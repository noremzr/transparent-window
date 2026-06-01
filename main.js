const { app, BrowserWindow, ipcMain, Tray, Menu, globalShortcut, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let tray;
let isQuitting = false;
let currentState = {
  titlebarVisible: true,
  clickThrough: false,
  opacity: 1,
  contentProtection: false,
};

function statePath() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function loadWindowState() {
  try {
    return JSON.parse(fs.readFileSync(statePath(), 'utf-8'));
  } catch {
    return {};
  }
}

function saveWindowState(state) {
  try {
    fs.writeFileSync(statePath(), JSON.stringify(state));
  } catch {
    // ignore
  }
}

function createWindow() {
  const saved = loadWindowState();
  currentState.opacity = saved.opacity !== undefined ? saved.opacity : 1;
  currentState.contentProtection = saved.contentProtection !== undefined ? saved.contentProtection : false;

  mainWindow = new BrowserWindow({
    width: saved.width || 800,
    height: saved.height || 600,
    x: saved.x,
    y: saved.y,
    transparent: true,
    frame: false,
    resizable: true,
    alwaysOnTop: saved.alwaysOnTop !== undefined ? saved.alwaysOnTop : true,
    opacity: currentState.opacity,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      webviewTag: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  let saveTimer;
  const debouncedSave = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const b = mainWindow.getBounds();
      saveWindowState({
        x: b.x, y: b.y, width: b.width, height: b.height,
        alwaysOnTop: mainWindow.isAlwaysOnTop(),
        url: currentState.url,
        opacity: currentState.opacity,
        contentProtection: currentState.contentProtection,
      });
    }, 500);
  };

  mainWindow.on('resize', debouncedSave);
  mainWindow.on('move', debouncedSave);
  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  const iconPath = path.join(__dirname, 'icon.png');
  tray = new Tray(nativeImage.createFromPath(iconPath));
  tray.setToolTip('Transparent Window');
  tray.on('double-click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) mainWindow.focus();
      else mainWindow.show();
    }
  });
  updateTrayMenu();
}

function updateTrayMenu() {
  const { titlebarVisible, clickThrough, opacity } = currentState;
  const items = [];

  if (titlebarVisible) {
    items.push({
      label: 'Ocultar barra de navegação (Ctrl+Shift+H)',
      click: () => { if (mainWindow) mainWindow.webContents.send('toggle-titlebar'); },
    });
  } else {
    items.push({
      label: 'Mostrar barra de navegação (Ctrl+Shift+H)',
      click: () => { if (mainWindow) mainWindow.webContents.send('toggle-titlebar'); },
    });
    items.push({
      label: clickThrough ? 'Modo interativo (Ctrl+Shift+T)' : 'Modo click-through (Ctrl+Shift+T)',
      click: () => { if (mainWindow) mainWindow.webContents.send('toggle-mode'); },
    });
  }

  items.push({ type: 'separator' });

  const pct = Math.round(opacity * 100);
  items.push({
    label: `Opacidade: ${pct}%`,
    submenu: [
      { label: '100%', click: () => setWindowOpacity(1) },
      { label: '75%', click: () => setWindowOpacity(0.75) },
      { label: '50%', click: () => setWindowOpacity(0.5) },
      { label: '25%', click: () => setWindowOpacity(0.25) },
    ],
  });

  items.push({
    label: 'Redimensionar',
    submenu: [
      { label: '1920 × 1080', click: () => resizeWindow(1920, 1080) },
      { label: '1280 × 720', click: () => resizeWindow(1280, 720) },
      { label: '800 × 600', click: () => resizeWindow(800, 600) },
    ],
  });

  items.push({ type: 'separator' });

  items.push({
    label: currentState.contentProtection ? 'Proteção de captura: ON (Ctrl+Shift+C)' : 'Proteção de captura: OFF (Ctrl+Shift+C)',
    click: () => toggleContentProtection(),
  });

  items.push({ type: 'separator' });

  items.push({
    label: mainWindow && mainWindow.isVisible() ? 'Esconder janela' : 'Mostrar janela',
    click: () => {
      if (!mainWindow) return;
      if (mainWindow.isVisible()) mainWindow.hide();
      else mainWindow.show();
    },
  });

  items.push({ type: 'separator' });
  items.push({
    label: 'Sair',
    click: () => {
      isQuitting = true;
      app.quit();
    },
  });

  tray.setContextMenu(Menu.buildFromTemplate(items));
}

function setWindowOpacity(val) {
  if (!mainWindow) return;
  currentState.opacity = val;
  mainWindow.setOpacity(val);
  if (mainWindow.webContents) mainWindow.webContents.send('opacity-changed', val);
  const b = mainWindow.getBounds();
  saveWindowState({
    x: b.x, y: b.y, width: b.width, height: b.height,
    alwaysOnTop: mainWindow.isAlwaysOnTop(),
    url: currentState.url,
    opacity: val,
  });
  if (tray) updateTrayMenu();
}

function resizeWindow(w, h) {
  if (!mainWindow) return;
  const b = mainWindow.getBounds();
  mainWindow.setBounds({ width: w, height: h, x: b.x, y: b.y });
}

function toggleContentProtection() {
  if (!mainWindow) return;
  currentState.contentProtection = !currentState.contentProtection;
  mainWindow.setContentProtection(currentState.contentProtection);
  if (mainWindow.webContents) mainWindow.webContents.send('toggle-protection');
  if (tray) updateTrayMenu();
}

function registerShortcuts() {
  globalShortcut.register('CommandOrControl+Shift+H', () => {
    if (mainWindow) mainWindow.webContents.send('toggle-titlebar');
  });

  globalShortcut.register('CommandOrControl+Shift+T', () => {
    if (mainWindow) mainWindow.webContents.send('toggle-mode');
  });

  globalShortcut.register('CommandOrControl+Shift+C', () => {
    toggleContentProtection();
  });
}

app.whenReady().then(() => {
  createWindow();
  createTray();
  registerShortcuts();
});

app.on('window-all-closed', () => {
  // do nothing — app stays in tray
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (tray) tray.destroy();
});

app.on('activate', () => {
  if (mainWindow) mainWindow.show();
});

ipcMain.handle('get-bounds', () => {
  if (!mainWindow) return null;
  return mainWindow.getBounds();
});

ipcMain.handle('set-bounds', (_event, bounds) => {
  if (!mainWindow) return;
  const { x, y, width, height } = bounds;
  if (x !== undefined && y !== undefined && width !== undefined && height !== undefined) {
    mainWindow.setBounds({ x, y, width, height });
  }
});

ipcMain.handle('set-always-on-top', (_event, flag) => {
  if (!mainWindow) return;
  mainWindow.setAlwaysOnTop(flag);
});

ipcMain.handle('hide-window', () => {
  if (mainWindow) mainWindow.hide();
});

ipcMain.handle('set-opacity', (_event, val) => {
  setWindowOpacity(val);
});

ipcMain.handle('toggle-devtools', () => {
  if (!mainWindow) return;
  if (mainWindow.webContents.isDevToolsOpened()) {
    mainWindow.webContents.closeDevTools();
  } else {
    mainWindow.webContents.openDevTools();
  }
});

ipcMain.handle('titlebar-state-changed', (_event, state) => {
  currentState = { ...currentState, ...state };
  if (tray) updateTrayMenu();
});

ipcMain.handle('set-content-protection', (_event, flag) => {
  if (!mainWindow) return;
  currentState.contentProtection = flag;
  mainWindow.setContentProtection(flag);
  if (tray) updateTrayMenu();
});

ipcMain.handle('set-click-through', (_event, flag) => {
  if (!mainWindow) return;
  mainWindow.setIgnoreMouseEvents(flag, { forward: true });
});

ipcMain.handle('get-saved-state', () => {
  return loadWindowState();
});

ipcMain.handle('save-url', (_event, url) => {
  currentState.url = url;
  const saved = loadWindowState();
  saved.url = url;
  saveWindowState(saved);
});
