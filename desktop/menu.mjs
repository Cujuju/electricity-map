import { app, dialog, Menu } from 'electron';

export function installMenu({ name, getWindow, external }) {
  const mac = process.platform === 'darwin';
  const menu = Menu.buildFromTemplate([
    ...(mac
      ? [{ label: name, submenu: [{ role: 'about' }, { type: 'separator' }, { role: 'quit' }] }]
      : []),
    { label: 'File', submenu: [{ role: mac ? 'close' : 'quit' }] },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        ...(!app.isPackaged ? [{ role: 'toggleDevTools' }] : []),
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    { label: 'Window', submenu: [{ role: 'minimize' }, { role: 'zoom' }, { role: 'close' }] },
    {
      label: 'Help',
      submenu: [
        {
          label: 'EIA electricity data',
          click: () => external('https://www.eia.gov/electricity/data.php'),
        },
        {
          label: 'Project repository',
          click: () => external('https://github.com/Cujuju/electricity-map'),
        },
        ...(!mac
          ? [
              {
                label: 'About Electricity Map',
                click: () =>
                  dialog.showMessageBox(getWindow(), {
                    type: 'info',
                    title: 'Electricity Map',
                    message: `Electricity Map ${app.getVersion()}`,
                    detail:
                      'SolidJS + Electron + Node.js\nData: U.S. Energy Information Administration\nDesktop shell adapted from Spillway (MIT).',
                  }),
              },
            ]
          : []),
      ],
    },
  ]);
  Menu.setApplicationMenu(menu);
  app.setAboutPanelOptions({
    applicationName: 'Electricity Map',
    applicationVersion: app.getVersion(),
    credits: 'EIA electricity data. Desktop shell adapted from Spillway (MIT).',
  });
}
