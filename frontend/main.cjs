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
  // 如果设置了 SKIP_BACKEND_START 环境变量，跳过启动（由外部脚本管理）
  if (process.env.SKIP_BACKEND_START === 'true') {
    console.log('Skipping backend start (managed by external script)');
    return;
  }

  const isDev = !app.isPackaged;
  let backendPath;
  let args = [];

  if (isDev) {
    // In dev, run using 'go run'
    // backend is at ../backend
    const backendDir = path.join(__dirname, '../backend');
    backendPath = 'go';
    args = ['run', 'main.go', '-port=58231']; // Using 58231
    
    console.log('Starting backend from:', backendDir);
    
    // 确定正确的 GOROOT（如果需要）
    const env = { ...process.env };
    // 如果 GOROOT 被设为错误的路径，修正它
    if (env.GOROOT && env.GOROOT.endsWith('/go@1.21') && !env.GOROOT.endsWith('/libexec')) {
      env.GOROOT = env.GOROOT + '/libexec';
      console.log('Fixed GOROOT:', env.GOROOT);
    }
    
    backendProcess = spawn(backendPath, args, {
      cwd: backendDir,
      stdio: 'inherit', // Pipe output to console
      env
    });
  } else {
    // In production, binary is in extraResources
    const binaryName = 'score-record-backend';
    // electron-builder puts extraResources in process.resourcesPath
    backendPath = path.join(process.resourcesPath, binaryName);
    
    // Make sure binary is executable
    const fs = require('fs');
    try {
      fs.chmodSync(backendPath, 0o755);
    } catch (err) {
      console.error('Could not set executable permissions:', err);
    }
    
    console.log('Starting backend from:', backendPath);
    console.log('Backend exists:', fs.existsSync(backendPath));
    
    backendProcess = spawn(backendPath, ['-port=58231'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: false
    });
    
    if (backendProcess.stdout) {
      backendProcess.stdout.on('data', (data) => {
        console.log(`Backend: ${data}`);
      });
    }
    
    if (backendProcess.stderr) {
      backendProcess.stderr.on('data', (data) => {
        console.error(`Backend Error: ${data}`);
      });
    }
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
  // 只有在 Electron 自己启动的后端进程才需要清理
  // 如果后端是由外部脚本启动的，不清理
  if (backendProcess && process.env.SKIP_BACKEND_START !== 'true') {
    console.log('Killing backend process...');
    backendProcess.kill();
  }
});

