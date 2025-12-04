const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let backendProcess;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, // For MVP simplicity. Ideally should use preload.
    },
  });

  // Load the app
  const isDev = !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist/index.html'));
  }

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

function startBackend() {
  const isDev = !app.isPackaged;
  let backendPath;
  let args = [];

  if (isDev) {
    // In dev, run using 'go run'
    // backend is at ../backend
    const backendDir = path.join(__dirname, '../backend');
    backendPath = 'go';
    args = ['run', 'main.go', '-port=8080']; // Using 8080
    
    console.log('Starting backend from:', backendDir);
    
    backendProcess = spawn(backendPath, args, {
      cwd: backendDir,
      stdio: 'inherit', // Pipe output to console
      env: { ...process.env }
    });
  } else {
    // In production, assume binary is next to executable or in resources
    // detailed path logic needed for packaged app, skipping for basic MVP run
    // assuming binary named 'score-record-backend' exists in resources
    const binaryName = 'score-record-backend'; 
    backendPath = path.join(process.resourcesPath, binaryName);
    backendProcess = spawn(backendPath, ['-port=8080']);
  }

  backendProcess.on('error', (err) => {
    console.error('Failed to start backend:', err);
  });

  backendProcess.on('exit', (code, signal) => {
    console.log(`Backend process exited with code ${code} and signal ${signal}`);
  });
}

app.on('ready', () => {
  startBackend();
  // Wait a bit for backend to start? Or just retry in frontend.
  // Ideally use wait-on in script, but here we just start it.
  setTimeout(createWindow, 1000); 
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
  // On macOS it's common to keep app active, but we need to kill backend?
  // User req: "Electron closed -> kill Go". "Closed" usually means Quit.
  // But if window closed but app running, maybe keep backend?
  // Let's stick to simple: if all windows closed, quit app (and kill backend).
  app.quit();
});

app.on('activate', function () {
  if (mainWindow === null) {
    createWindow();
  }
});

app.on('will-quit', () => {
  if (backendProcess) {
    console.log('Killing backend process...');
    backendProcess.kill();
  }
});

