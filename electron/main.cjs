const path = require('path');
const { app, BrowserWindow, ipcMain } = require('electron');
const db = require('./db.cjs');

let mainWindow = null;
let currentSession = null;

function requireAuth(fn) {
  return (_e, payload) => {
    if (!currentSession) return { ok: false, error: 'Sesi belum login.' };
    return fn(payload);
  };
}

function requireAdmin(fn) {
  return (_e, payload) => {
    if (!currentSession || currentSession.role !== 'Owner') {
      return { ok: false, error: 'Akses ditolak: hanya Admin/Owner yang diizinkan.' };
    }
    return fn(payload);
  };
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 1024,
    minHeight: 680,
    icon: path.join(__dirname, '../public/app-icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (!app.isPackaged && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else if (!app.isPackaged && !require('fs').existsSync(path.join(__dirname, '../dist/index.html'))) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(async () => {
  await db.initDatabase(app.getPath('userData'));

  ipcMain.handle('pos:getState', () => db.getAllState());
  ipcMain.handle('pos:login', (_e, payload) => {
    const res = db.loginUser(payload);
    if (res.ok) currentSession = res.user;
    return res;
  });
  ipcMain.handle('pos:logout', () => {
    currentSession = null;
    return { ok: true };
  });
  ipcMain.handle('pos:processOrder', requireAuth((payload) => db.processOrder(payload)));
  ipcMain.handle('pos:markOrderDone', requireAuth((trxId) => db.markOrderDone(trxId)));
  ipcMain.handle('pos:addExpense', requireAdmin((payload) => db.addExpense(payload)));
  ipcMain.handle('pos:restockIngredient', requireAuth((payload) => db.restockIngredient(payload)));
  ipcMain.handle('pos:addIngredient', requireAdmin((payload) => db.addIngredient(payload)));
  ipcMain.handle('pos:addProduct', requireAdmin((payload) => db.addProduct(payload)));
  ipcMain.handle('pos:updateProduct', requireAdmin((payload) => db.updateProduct(payload)));
  ipcMain.handle('pos:deleteProduct', requireAdmin((id) => db.deleteProduct(id)));
  ipcMain.handle('pos:saveSettings', requireAdmin((payload) => db.saveSettings(payload)));
  ipcMain.handle('pos:resetDemo', requireAdmin(() => db.resetDemoDatabase()));

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
