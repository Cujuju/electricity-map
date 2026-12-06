import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  applyDevCdpSwitches,
  clearDevCdpPortFile,
  desktopCSP,
  isExternalURL,
  isTrustedURL,
  normalizeWindowState,
  resolveDevCdpPort,
  sanitizeSearch,
  searchFromDeepLink,
  readIconPreference,
  writeIconPreference,
} from '../desktop/state.mjs';

test('app icon defaults to purple and persists only supported colors', () => {
  const directory = mkdtempSync(join(tmpdir(), 'electricity-icon-'));
  const file = join(directory, 'icon.json');
  try {
    assert.equal(readIconPreference(file), 'purple');
    writeIconPreference(file, 'blue');
    assert.equal(readIconPreference(file), 'blue');
    assert.throws(() => writeIconPreference(file, '../../other'), /Unknown app icon/);
    assert.equal(readIconPreference(file), 'blue');
    writeIconPreference(file, 'purple');
    assert.equal(readIconPreference(file), 'purple');
    for (const value of ['broken', 'null', '{"icon":"unknown"}']) {
      writeFileSync(file, value);
      assert.equal(readIconPreference(file), 'purple');
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('desktop links accept only the app scheme and recognized dashboard parameters', () => {
  assert.equal(
    searchFromDeepLink('electricity-map://open?state=CA&lab=changes&theme=arcade'),
    '?state=CA&lab=changes&theme=arcade',
  );
  for (const value of [
    'javascript:alert(1)',
    'https://example.com/?state=CA',
    'electricity-map://other?state=CA',
    'electricity-map://open/path',
    'electricity-map://user@open/?state=CA',
    'electricity-map://open/#unsafe',
  ])
    assert.equal(searchFromDeepLink(value), null);
  assert.equal(sanitizeSearch('?state=TX&file=private&state=CA'), '?state=CA');
  assert.equal(sanitizeSearch(`?county=${'a'.repeat(201)}`), '');
  assert.equal(sanitizeSearch('a'.repeat(6001)), '');
});

test('desktop CSP keeps script execution local and enables blob workers only for Vite development', () => {
  for (const development of [false, true]) {
    const csp = desktopCSP(development);
    assert.ok(csp.includes("script-src 'self';"));
    assert.ok(!csp.includes('unsafe-eval'));
    assert.ok(csp.includes("frame-ancestors 'none'"));
    assert.ok(csp.includes(development ? "worker-src 'self' blob:" : "worker-src 'none'"));
  }
});

test('desktop navigation trusts only the app document at its exact local origin', () => {
  const origin = 'http://127.0.0.1:12345';
  assert.equal(isTrustedURL(`${origin}/?state=TX`, origin), true);
  for (const url of [
    'http://127.0.0.1:12346/',
    'http://localhost:12345/',
    `${origin}/assets/file.js`,
    `${origin}.evil.test/`,
    'file:///private',
    'https://www.eia.gov/',
    'javascript:alert(1)',
  ])
    assert.equal(isTrustedURL(url, origin), false);
  assert.equal(isExternalURL('https://www.eia.gov/'), true);
  for (const url of [
    'file:///private',
    'javascript:alert(1)',
    'https://user:password@example.com/',
  ])
    assert.equal(isExternalURL(url), false);
});

test('window restoration handles unplugged monitors, corrupt sizes and negative display coordinates', () => {
  const areas = [
    { x: 0, y: 0, width: 1440, height: 900 },
    { x: -1920, y: 0, width: 1920, height: 1080 },
  ];
  const restored = normalizeWindowState(
    { x: -1800, y: 100, width: 1200, height: 800, maximized: true, search: '?design=cosmic' },
    areas,
  );
  assert.equal(restored.x, -1800);
  assert.equal(restored.maximized, true);
  assert.equal(restored.search, '?design=cosmic');
  const missing = normalizeWindowState({ x: 9000, y: 9000, width: 6000, height: 6000 }, areas);
  assert.deepEqual(
    { x: missing.x, y: missing.y, width: missing.width, height: missing.height },
    { x: 0, y: 0, width: 1440, height: 900 },
  );
  const corrupt = normalizeWindowState({ width: NaN, height: -10, maximized: 'yes' }, areas);
  assert.equal(corrupt.width, 1440);
  assert.equal(corrupt.height, 600);
  assert.equal(corrupt.maximized, false);
});

test('dev CDP port resolution defaults to ephemeral 0 and accepts valid overrides or opt-outs', () => {
  for (const value of [undefined, null, '', '   ', '0', ' 0 '])
    assert.equal(resolveDevCdpPort(value), 0);
  assert.equal(resolveDevCdpPort('1'), 1);
  assert.equal(resolveDevCdpPort('9222'), 9222);
  assert.equal(resolveDevCdpPort(' 65534 '), 65534);
  for (const value of [
    'off',
    'OFF',
    'false',
    'False',
    'disabled',
    'none',
    ' NONE ',
    '65535',
    '65536',
    '-1',
    '00',
    '09222',
    '9222.5',
    '9222px',
    'true',
    'auto',
    9222,
  ])
    assert.equal(resolveDevCdpPort(value), null);
});

test('dev CDP switches apply only to unpackaged dev launches without explicit CLI overrides', () => {
  const makeCommandLine = (switches = new Set()) => {
    const calls = [];
    return {
      calls,
      hasSwitch: (name) => switches.has(name),
      appendSwitch: (name, value) => calls.push([name, value]),
    };
  };

  const devDefault = makeCommandLine();
  assert.deepEqual(
    applyDevCdpSwitches({
      isPackaged: false,
      development: true,
      argv: ['electron', '.', '--dev'],
      env: {},
      commandLine: devDefault,
    }),
    { host: '127.0.0.1', port: 0 },
  );
  assert.deepEqual(devDefault.calls, [
    ['remote-debugging-address', '127.0.0.1'],
    ['remote-debugging-port', '0'],
  ]);

  const devFixed = makeCommandLine();
  assert.deepEqual(
    applyDevCdpSwitches({
      isPackaged: false,
      development: true,
      argv: ['electron', '.', '--dev', '--remote-debugging-port-extra=1'],
      env: { ELECTRICITY_MAP_CDP_PORT: '9333' },
      commandLine: devFixed,
    }),
    { host: '127.0.0.1', port: 9333 },
  );
  assert.deepEqual(devFixed.calls, [
    ['remote-debugging-address', '127.0.0.1'],
    ['remote-debugging-port', '9333'],
  ]);

  const skippedCases = [
    { isPackaged: true, development: true, argv: ['app', '--dev'], env: {} },
    { isPackaged: false, development: false, argv: ['electron', '.'], env: {} },
    {
      isPackaged: false,
      development: true,
      argv: ['electron', '.', '--dev'],
      env: {},
      existingSwitches: new Set(['remote-debugging-port']),
    },
    {
      isPackaged: false,
      development: true,
      argv: ['electron', '.', '--dev', '--remote-debugging-port=9222'],
      env: {},
    },
    {
      isPackaged: false,
      development: true,
      argv: ['electron', '.', '--dev', '--remote-debugging-port', '0'],
      env: {},
    },
    {
      isPackaged: false,
      development: true,
      argv: ['electron', '.', '--dev'],
      env: { ELECTRICITY_MAP_CDP_PORT: 'off' },
    },
    {
      isPackaged: false,
      development: true,
      argv: ['electron', '.', '--dev'],
      env: { ELECTRICITY_MAP_CDP_PORT: 'invalid' },
    },
  ];
  for (const { existingSwitches, ...options } of skippedCases) {
    const commandLine = makeCommandLine(existingSwitches);
    assert.equal(applyDevCdpSwitches({ ...options, commandLine }), null);
    assert.deepEqual(commandLine.calls, []);
  }

  const profileDir = mkdtempSync(join(tmpdir(), 'electricity-cdp-'));
  const portFile = join(profileDir, 'DevToolsActivePort');
  try {
    writeFileSync(portFile, '9222\n/devtools/browser/stale\n');
    assert.equal(
      applyDevCdpSwitches({
        isPackaged: false,
        development: true,
        argv: ['electron', '.', '--dev', '--remote-debugging-port=9222'],
        env: {},
        commandLine: makeCommandLine(),
        userDataDir: profileDir,
      }),
      null,
    );
    assert.equal(existsSync(portFile), true);

    assert.equal(
      applyDevCdpSwitches({
        isPackaged: false,
        development: true,
        argv: ['electron', '.', '--dev'],
        env: { ELECTRICITY_MAP_CDP_PORT: 'off' },
        commandLine: makeCommandLine(),
        userDataDir: profileDir,
      }),
      null,
    );
    assert.equal(existsSync(portFile), false);

    writeFileSync(portFile, '9222\n/devtools/browser/active\n');
    clearDevCdpPortFile(profileDir);
    assert.equal(existsSync(portFile), false);
  } finally {
    rmSync(profileDir, { recursive: true, force: true });
  }
});
