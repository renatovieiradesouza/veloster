const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const si = require('systeminformation');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 440,
    height: 470,
    transparent: true,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    // backgroundColor: '#0a0e1a', // Removed to allow transparency
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', function () {
  if (mainWindow === null) {
    createWindow();
  }
});

ipcMain.on('close-app', () => {
  app.quit();
});

// System Data Monitoring
async function getSystemData() {
  try {
    const cpuLoad = await si.currentLoad();
    const mem = await si.mem();

    const cpuPercent = Math.round(cpuLoad.currentLoad);
    const ramPercent = Math.round((mem.used / mem.total) * 100);

    return {
      cpu: cpuPercent,
      ram: ramPercent
    };
  } catch (error) {
    console.error('Error fetching system data:', error);
    return { cpu: 0, ram: 0 };
  }
}

// Send data every second
setInterval(async () => {
  if (mainWindow) {
    const data = await getSystemData();
    console.log(`System Data - CPU: ${data.cpu}%, RAM: ${data.ram}%`); // Log para verificação
    mainWindow.webContents.send('system-data', data);
  }
}, 1000);
