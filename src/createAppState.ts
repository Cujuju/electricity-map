import { createEffect, createMemo, createResource, createSignal, onCleanup } from 'solid-js';
import { shareURL } from './desktop/links';
import {
  DESIGNS,
  isDesign,
  isTheme,
  observatoryPriceColor,
  type DashboardId,
  type DesignId,
  type ThemeId,
} from './designs/catalog';
import {
  downloadCSV,
  indexDataset,
  observation,
  percentage,
  previousYear,
  rankedStatesByPrice,
  SECTORS,
  snapshotPeriods,
  STATES,
} from './data';
import { LENSES } from './observatory/lenses';
import type { Dataset, Sector, StateDatum, View } from './types';

const params = new URLSearchParams(window.location.search);
const initialView = params.get('view');
const initialSector = params.get('sector');
const initialState = params.get('state');

async function loadDataset(): Promise<Dataset> {
  const response = await fetch('/api/electricity', {
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`The data service returned ${response.status}.`);
  const data = await response.json();
  if (data.schemaVersion !== 1 || !Array.isArray(data.rows) || !data.rows.length)
    throw new Error('The electricity snapshot is incomplete.');
  return data;
}

export function createAppState() {
  const [workspace, setWorkspace] = createSignal<'overview' | 'changes' | 'utilities'>(
    params.get('lab') === 'changes' || params.get('lab') === 'utilities'
      ? (params.get('lab') as 'changes' | 'utilities')
      : 'overview',
  );
  const initialDesign: DashboardId = isDesign(params.get('design'))
    ? (params.get('design') as DesignId)
    : 'original';
  const initialThemeParam = params.get('theme');
  const [design, setDesign] = createSignal<DashboardId>(initialDesign);
  const [theme, setTheme] = createSignal<ThemeId>(
    isTheme(initialThemeParam) ? initialThemeParam : initialDesign,
  );
  const observatoryColor = (value: number | null | undefined) =>
    observatoryPriceColor(value, theme());
  const [dataError, setDataError] = createSignal<string | null>(null);
  const [dataset, { refetch }] = createResource(async () => {
    setDataError(null);
    try {
      return await loadDataset();
    } catch (error) {
      setDataError(
        error instanceof Error ? error.message : 'The electricity data could not be loaded.',
      );
      return undefined;
    }
  });
  const [view, setView] = createSignal<View>(
    LENSES.some((lens) => lens.id === initialView) ? (initialView as View) : 'atlas',
  );
  const [sector, setSector] = createSignal<Sector>(
    SECTORS.some((item) => item.id === initialSector) ? (initialSector as Sector) : 'RES',
  );
  const [period, setPeriod] = createSignal('');
  const [selected, setSelected] = createSignal(
    STATES.some((state) => state.id === initialState) ? initialState! : 'CA',
  );
  const [hovered, setHovered] = createSignal<string | null>(null);
  const [hoveredPeriod, setHoveredPeriod] = createSignal<string | null>(null);
  const [relief, setRelief] = createSignal(true);
  const [playing, setPlaying] = createSignal(false);
  const [copied, setCopied] = createSignal(false);
  const [copyError, setCopyError] = createSignal(false);
  const [search, setSearch] = createSignal('');
  const [ranking, setRanking] = createSignal<'high' | 'low'>('high');
  let copiedTimer: ReturnType<typeof setTimeout>;

  const periods = createMemo(() => snapshotPeriods(dataset()));
  const index = createMemo(() => indexDataset(dataset() ?? ({ rows: [] } as unknown as Dataset)));
  const lens = createMemo(() => LENSES.find((lens) => lens.id === view())!);
  const currentIndex = createMemo(() => Math.max(0, periods().indexOf(period())));
  const national = createMemo(() => observation(index(), sector(), period(), 'US'));
  const nationalChange = createMemo(() =>
    percentage(
      national()?.price,
      observation(index(), sector(), previousYear(period()), 'US')?.price,
    ),
  );
  const stateData = createMemo<StateDatum[]>(() =>
    STATES.map((state) => {
      const row = observation(index(), sector(), period(), state.id);
      const previous = observation(index(), sector(), previousYear(period()), state.id);
      return {
        ...state,
        observation: row,
        previous,
        change: percentage(row?.price, previous?.price),
      };
    }),
  );
  const pricedStates = createMemo(() => rankedStatesByPrice(stateData()));
  const focused = createMemo(() => stateData().find((state) => state.id === selected())!);
  const detail = createMemo(() =>
    stateData().find((state) => state.id === (hovered() ?? selected()))!,
  );
  const history = createMemo(() =>
    periods()
      .map((date) => observation(index(), sector(), date, selected()))
      .filter((row) => row !== undefined),
  );
  const nationalHistory = createMemo(() =>
    periods()
      .map((date) => observation(index(), sector(), date, 'US'))
      .filter((row) => row !== undefined),
  );
  const visibleRanking = createMemo(() => {
    const sorted = ranking() === 'high' ? pricedStates() : [...pricedStates()].reverse();
    return sorted
      .filter((state) => `${state.name} ${state.id}`.toLowerCase().includes(search().toLowerCase()))
      .slice(0, search() ? 51 : 5);
  });
  const selectedRank = createMemo(
    () => pricedStates().findIndex((state) => state.id === detail().id) + 1,
  );
  const spread = createMemo(() => {
    const rows = pricedStates();
    return rows.length ? rows[0].observation!.price! - rows.at(-1)!.observation!.price! : null;
  });
  const hoverHistory = createMemo(() =>
    hoveredPeriod() ? history().find((row) => row.period === hoveredPeriod()) : undefined,
  );

  createEffect(() => {
    const available = periods();
    if (available.length && !period())
      setPeriod(
        available.includes(params.get('period') ?? '') ? params.get('period')! : available.at(-1)!,
      );
  });
  createEffect(() => {
    if (!period()) return;
    const query = new URLSearchParams(window.location.search);
    query.set('view', view());
    query.set('sector', sector());
    query.set('period', period());
    query.set('state', selected());
    if (design() !== 'original') query.set('design', design());
    else query.delete('design');
    if (theme() !== design()) query.set('theme', theme());
    else query.delete('theme');
    if (workspace() === 'overview') query.delete('lab');
    else query.set('lab', workspace());
    window.history.replaceState(null, '', `${window.location.pathname}?${query}`);
  });
  createEffect(() => {
    document.title =
      workspace() !== 'overview'
        ? `Electricity Intelligence — ${workspace() === 'changes' ? 'Change Lab' : 'Local Utilities'}`
        : design() === 'original'
          ? 'Electricity Map — A different kind of current'
          : `${DESIGNS.find((item) => item.id === design())!.name} — Electricity Map`;
  });
  createEffect(() => {
    if (workspace() !== 'overview') {
      setPlaying(false);
      return;
    }
    if (!playing() || !periods().length) return;
    const timer = setInterval(() => {
      const next = currentIndex() + 1;
      if (next >= periods().length) {
        setPlaying(false);
        return;
      }
      setPeriod(periods()[next]);
    }, 950);
    onCleanup(() => clearInterval(timer));
  });
  onCleanup(() => clearTimeout(copiedTimer));

  function choosePeriod(value: string) {
    setPlaying(false);
    setPeriod(value);
  }
  function step(direction: number) {
    choosePeriod(
      periods()[Math.max(0, Math.min(periods().length - 1, currentIndex() + direction))],
    );
  }
  function togglePlayback() {
    if (!playing() && currentIndex() === periods().length - 1) setPeriod(periods()[0]);
    setPlaying(!playing());
  }
  function chooseState(id: string) {
    setSelected(id);
    setHovered(null);
  }
  async function share() {
    try {
      await navigator.clipboard.writeText(shareURL());
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => {
      setCopied(false);
      setCopyError(false);
    }, 3500);
  }

  const downloadQuarter = () =>
    downloadCSV(
      dataset()!.rows.filter((row) => row.period === period() && row.sector === sector()),
      sector(),
      period(),
    );

  return {
    workspace,
    setWorkspace,
    design,
    setDesign,
    theme,
    setTheme,
    observatoryColor,
    dataError,
    dataset,
    refetch,
    view,
    setView,
    sector,
    setSector,
    period,
    selected,
    hovered,
    setHovered,
    hoveredPeriod,
    setHoveredPeriod,
    relief,
    setRelief,
    playing,
    copied,
    copyError,
    search,
    setSearch,
    ranking,
    setRanking,
    periods,
    lens,
    currentIndex,
    national,
    nationalChange,
    stateData,
    pricedStates,
    focused,
    detail,
    history,
    nationalHistory,
    visibleRanking,
    selectedRank,
    spread,
    hoverHistory,
    choosePeriod,
    step,
    togglePlayback,
    chooseState,
    share,
    downloadQuarter,
  };
}

export type AppState = ReturnType<typeof createAppState>;
