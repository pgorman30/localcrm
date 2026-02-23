const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const waitOn = require('wait-on');

let mainWindow;
let serverProcess;

function startServer() {
  const serverPath = path.join(process.resourcesPath, 'app', 'server/index.js');
  serverProcess = spawn('node', [serverPath], {
    env: {
      ...process.env,
      PORT: '5000',
    },
    stdio: 'inherit'
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
    title: 'LocalCRM',
    show: false,
  });

  // In production, load the built React app
  mainWindow.loadFile(path.join(__dirname, 'client/build/index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  startServer();
  await waitOn({ resources: ['http://localhost:5000'], timeout: 15000 });
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (serverProcess) serverProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});