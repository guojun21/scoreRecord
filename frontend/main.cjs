const { app, BrowserWindow, ipcMain, protocol } = require('electron');
const path = require('path');

// 动态加载 db.cjs，支持开发和生产环境
let DatabaseService;
if (app.isPackaged) {
  // 生产环境：从 app.asar 内部加载（backend/ 已包含在打包文件中）
  DatabaseService = require(path.join(__dirname, 'backend', 'db.cjs'));
} else {
  // 开发环境：从 frontend/backend/ 加载，确保能正确解析 frontend/node_modules
  DatabaseService = require(path.join(__dirname, 'backend', 'db.cjs'));
}

let mainWindow;
let dbService;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    title: '领导印象分记录系统',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  // Load the app
  const isDev = !app.isPackaged;
  if (isDev) {
    const devUrl = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5174';
    mainWindow.loadURL(devUrl);
    mainWindow.webContents.openDevTools();
  } else {
    const indexPath = path.join(__dirname, 'dist', 'index.html');
    console.log('Loading:', indexPath);
    mainWindow.loadFile(indexPath).catch(err => {
      console.error('Failed to load index.html:', err);
    });
    // 打开开发者工具以便调试
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

function setupDatabase() {
  try {
    // 使用 Electron 的 userData 路径
    const userDataPath = app.getPath('home');
    const appSupportPath = path.join(userDataPath, 'Library', 'Application Support');
    console.log('Database path:', appSupportPath);
    dbService = new DatabaseService(appSupportPath);
    console.log('Database initialized successfully');
  } catch (err) {
    console.error('Failed to initialize database:', err);
  }
}

function setupIpcHandlers() {
  // ==================== Leaders API ====================
  
  ipcMain.handle('db:getLeaders', () => {
    try {
      return { success: true, data: dbService.getLeaders() };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('db:createLeader', (_, name, position) => {
    try {
      return { success: true, data: dbService.createLeader(name, position) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('db:deleteLeader', (_, id) => {
    try {
      return { success: true, data: dbService.deleteLeader(id) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // ==================== Records API ====================

  ipcMain.handle('db:getRecords', (_, leaderId) => {
    try {
      return { success: true, data: dbService.getRecords(leaderId) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('db:createRecord', (_, data) => {
    try {
      return { success: true, data: dbService.createRecord(data) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('db:updateRecord', (_, id, updates) => {
    try {
      return { success: true, data: dbService.updateRecord(id, updates) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // ==================== Images API ====================

  ipcMain.handle('db:uploadImage', (_, imageData) => {
    try {
      return { success: true, data: dbService.uploadImage(imageData) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('db:getImage', (_, filename) => {
    try {
      const result = dbService.getImage(filename);
      return { 
        success: true, 
        data: {
          buffer: result.buffer.toString('base64'),
          contentType: result.contentType
        }
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('db:getImagePath', (_, filename) => {
    try {
      return { success: true, data: dbService.getImagePath(filename) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });
}

// 注册自定义协议来访问本地图片
function setupProtocol() {
  protocol.registerFileProtocol('score-record', (request, callback) => {
    const url = request.url.replace('score-record://', '');
    try {
      const filePath = dbService.getImagePath(url);
      callback({ path: filePath });
    } catch (err) {
      callback({ error: -2 }); // net::ERR_FAILED
    }
  });
}

app.on('ready', () => {
  setupDatabase();
  setupIpcHandlers();
  setupProtocol();
  createWindow();
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
  app.quit();
});

app.on('activate', function () {
  if (mainWindow === null) {
    createWindow();
  }
});

app.on('will-quit', () => {
  // 关闭数据库连接
  if (dbService) {
    dbService.close();
  }
});
