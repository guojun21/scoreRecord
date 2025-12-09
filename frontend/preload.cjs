/**
 * Electron 预加载脚本
 * 安全地将数据库 API 暴露给渲染进程
 */

const { contextBridge, ipcRenderer } = require('electron');

// 暴露安全的 API 给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // ==================== Leaders API ====================
  
  getLeaders: () => ipcRenderer.invoke('db:getLeaders'),
  
  createLeader: (name, position) => 
    ipcRenderer.invoke('db:createLeader', name, position),
  
  deleteLeader: (id) => 
    ipcRenderer.invoke('db:deleteLeader', id),

  // ==================== Records API ====================
  
  getRecords: (leaderId) => 
    ipcRenderer.invoke('db:getRecords', leaderId),
  
  createRecord: (data) => 
    ipcRenderer.invoke('db:createRecord', data),
  
  updateRecord: (id, updates) => 
    ipcRenderer.invoke('db:updateRecord', id, updates),

  // ==================== Images API ====================
  
  uploadImage: (imageData) => 
    ipcRenderer.invoke('db:uploadImage', imageData),
  
  getImage: (filename) => 
    ipcRenderer.invoke('db:getImage', filename),
  
  getImagePath: (filename) => 
    ipcRenderer.invoke('db:getImagePath', filename),
});





