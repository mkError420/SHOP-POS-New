const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const IPCHandlers = require('./electron/ipcHandlers');
const db = require('./database/db');

async function createWindow() {
  // Initialize database first
  try {
    await db.initialize();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    return;
  }

  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // Load the built app
  win.loadFile('dist/index.html');
  win.webContents.openDevTools();
}

app.whenReady().then(async () => {
  // Setup IPC handlers
  IPCHandlers.setup(ipcMain);
  await createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
