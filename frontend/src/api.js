/**
 * 前端 API 层
 * 封装与 Electron 主进程的通信
 * 提供与原 HTTP API 相似的接口
 */

// 检查是否在 Electron 环境中
const isElectron = () => {
  return window.electronAPI !== undefined;
};

// 开发模式下的 HTTP API 基础地址（fallback）
const API_BASE = 'http://localhost:58231/api';

/**
 * API 封装
 */
export const api = {
  // ==================== Leaders API ====================
  
  async getLeaders() {
    if (isElectron()) {
      const result = await window.electronAPI.getLeaders();
      if (!result.success) throw new Error(result.error);
      return result.data || [];
    }
    // Fallback: HTTP API (开发模式)
    const res = await fetch(`${API_BASE}/leaders`);
    return res.json();
  },

  async createLeader(name, position = '') {
    if (isElectron()) {
      const result = await window.electronAPI.createLeader(name, position);
      if (!result.success) throw new Error(result.error);
      return result.data;
    }
    // Fallback: HTTP API
    const res = await fetch(`${API_BASE}/leaders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, position }),
    });
    return res.json();
  },

  async deleteLeader(id) {
    if (isElectron()) {
      const result = await window.electronAPI.deleteLeader(id);
      if (!result.success) throw new Error(result.error);
      return result.data;
    }
    // Fallback: HTTP API
    const res = await fetch(`${API_BASE}/leaders/${id}`, {
      method: 'DELETE',
    });
    return res.json();
  },

  // ==================== Records API ====================

  async getRecords(leaderId) {
    if (isElectron()) {
      const result = await window.electronAPI.getRecords(leaderId);
      if (!result.success) throw new Error(result.error);
      return result.data;
    }
    // Fallback: HTTP API
    const res = await fetch(`${API_BASE}/records?leader_id=${leaderId}`);
    return res.json();
  },

  async createRecord({ leaderId, date, content, score, images = [] }) {
    if (isElectron()) {
      const result = await window.electronAPI.createRecord({
        leaderId,
        date,
        content,
        score,
        images,
      });
      if (!result.success) throw new Error(result.error);
      return result.data;
    }
    // Fallback: HTTP API
    const res = await fetch(`${API_BASE}/records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leader_id: leaderId,
        date,
        content,
        score,
        images,
      }),
    });
    return res.json();
  },

  async updateRecord(id, updates) {
    if (isElectron()) {
      const result = await window.electronAPI.updateRecord(id, updates);
      if (!result.success) throw new Error(result.error);
      return result.data;
    }
    // Fallback: HTTP API
    const res = await fetch(`${API_BASE}/records/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return res.json();
  },

  // ==================== Images API ====================

  async uploadImage(imageData) {
    if (isElectron()) {
      const result = await window.electronAPI.uploadImage(imageData);
      if (!result.success) throw new Error(result.error);
      return result.data;
    }
    // Fallback: HTTP API
    const res = await fetch(`${API_BASE}/images`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageData }),
    });
    return res.json();
  },

  /**
   * 获取图片 URL
   * 在 Electron 中返回 base64 data URL
   * 在浏览器中返回 HTTP URL
   */
  async getImageUrl(imageName) {
    // 如果已经是完整的 URL 或 data URL，直接返回
    if (imageName.startsWith('http') || imageName.startsWith('data:')) {
      return imageName;
    }
    
    if (isElectron()) {
      try {
        const result = await window.electronAPI.getImage(imageName);
        if (!result.success) {
          console.error('Failed to get image:', result.error);
          return null;
        }
        return `data:${result.data.contentType};base64,${result.data.buffer}`;
      } catch (err) {
        console.error('Failed to get image:', err);
        return null;
      }
    }
    // Fallback: HTTP API
    return `${API_BASE}/images/${imageName}`;
  },
};

export default api;





