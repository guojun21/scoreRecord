/**
 * 数据库服务层 - 使用 better-sqlite3 替代 Go 后端
 * 数据库文件位置：~/Library/Application Support/ScoreRecordMVP/data.db
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

class DatabaseService {
  constructor(userDataPath) {
    // 数据库目录：与原 Go 后端保持一致
    const dbDir = path.join(userDataPath, 'ScoreRecordMVP');
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    
    this.dbPath = path.join(dbDir, 'data.db');
    this.imagesDir = path.join(dbDir, 'images');
    
    // 创建图片目录
    if (!fs.existsSync(this.imagesDir)) {
      fs.mkdirSync(this.imagesDir, { recursive: true });
    }
    
    console.log('Database path:', this.dbPath);
    console.log('Images directory:', this.imagesDir);
    
    // 打开数据库（如果不存在会自动创建）
    this.db = new Database(this.dbPath);
    this.initTables();
  }

  /**
   * 初始化数据库表（与 Go 后端保持一致）
   */
  initTables() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS leaders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        position TEXT,
        is_deleted INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        leader_id INTEGER,
        event_date TEXT,
        content TEXT,
        score_change INTEGER,
        images TEXT DEFAULT '',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(leader_id) REFERENCES leaders(id)
      );
    `);
  }

  /**
   * 生成唯一 ID（与 Go 后端保持一致）
   */
  generateUniqueID() {
    const timestamp = Date.now();
    const randomBytes = crypto.randomBytes(8).toString('hex');
    return `${timestamp}_${randomBytes}`;
  }

  // ==================== Leaders API ====================

  /**
   * 获取所有未删除的领导
   */
  getLeaders() {
    const stmt = this.db.prepare(`
      SELECT id, name, position, is_deleted, created_at 
      FROM leaders 
      WHERE is_deleted = 0 
      ORDER BY created_at DESC
    `);
    return stmt.all();
  }

  /**
   * 创建领导
   */
  createLeader(name, position = '') {
    const stmt = this.db.prepare(`
      INSERT INTO leaders (name, position) VALUES (?, ?)
    `);
    const result = stmt.run(name, position);
    return {
      id: result.lastInsertRowid,
      name,
      position
    };
  }

  /**
   * 删除领导（软删除）
   */
  deleteLeader(id) {
    const stmt = this.db.prepare(`
      UPDATE leaders SET is_deleted = 1 WHERE id = ?
    `);
    stmt.run(id);
    return { status: 'deleted' };
  }

  // ==================== Records API ====================

  /**
   * 获取指定领导的所有记录（带累计分数）
   */
  getRecords(leaderId) {
    const stmt = this.db.prepare(`
      SELECT id, leader_id, event_date, content, score_change, 
             COALESCE(images, '') as images, created_at 
      FROM records 
      WHERE leader_id = ? 
      ORDER BY event_date ASC, created_at ASC
    `);
    const rows = stmt.all(leaderId);
    
    // 计算累计分数
    let runningTotal = 0;
    const records = rows.map(row => {
      runningTotal += row.score_change;
      return {
        ...row,
        total_score: runningTotal
      };
    });
    
    return {
      records,
      current_total_score: runningTotal
    };
  }

  /**
   * 创建记录
   */
  createRecord({ leaderId, date, content, score, images = [] }) {
    // 如果日期为空，使用当前时间
    const eventDate = date || new Date().toISOString().slice(0, 19).replace('T', 'T');
    
    // 保存图片并获取文件名列表
    const imageNames = [];
    for (const imgData of images) {
      try {
        const fileName = this.saveBase64Image(imgData);
        if (fileName) {
          imageNames.push(fileName);
        }
      } catch (err) {
        console.error('Failed to save image:', err);
      }
    }
    const imagesStr = imageNames.join(',');
    
    const stmt = this.db.prepare(`
      INSERT INTO records (leader_id, event_date, content, score_change, images) 
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(leaderId, eventDate, content, score, imagesStr);
    
    // 计算新的总分
    const totalStmt = this.db.prepare(`
      SELECT SUM(score_change) as total FROM records WHERE leader_id = ?
    `);
    const totalResult = totalStmt.get(leaderId);
    const newTotal = totalResult?.total || 0;
    
    return {
      id: result.lastInsertRowid,
      current_total_score: newTotal,
      images: imageNames
    };
  }

  /**
   * 更新记录
   */
  updateRecord(id, updates) {
    const fields = [];
    const values = [];
    
    if (updates.event_date !== undefined) {
      fields.push('event_date = ?');
      values.push(updates.event_date);
    }
    if (updates.content !== undefined) {
      fields.push('content = ?');
      values.push(updates.content);
    }
    if (updates.score_change !== undefined) {
      fields.push('score_change = ?');
      values.push(updates.score_change);
    }
    if (updates.images !== undefined) {
      fields.push('images = ?');
      values.push(updates.images);
    }
    
    if (fields.length === 0) {
      throw new Error('At least one field is required');
    }
    
    values.push(id);
    const stmt = this.db.prepare(`
      UPDATE records SET ${fields.join(', ')} WHERE id = ?
    `);
    const result = stmt.run(...values);
    
    if (result.changes === 0) {
      throw new Error('Record not found');
    }
    
    // 获取更新后记录的 leader_id，重新计算总分
    const recordStmt = this.db.prepare('SELECT leader_id FROM records WHERE id = ?');
    const record = recordStmt.get(id);
    
    let total = 0;
    if (record) {
      const totalStmt = this.db.prepare(`
        SELECT SUM(score_change) as total FROM records WHERE leader_id = ?
      `);
      const totalResult = totalStmt.get(record.leader_id);
      total = totalResult?.total || 0;
    }
    
    return {
      status: 'updated',
      id,
      current_total_score: total
    };
  }

  // ==================== Images API ====================

  /**
   * 保存 base64 图片到文件
   */
  saveBase64Image(data) {
    // 移除 data:image/xxx;base64, 前缀
    const parts = data.split(',');
    let base64Data, ext;
    
    if (parts.length === 2) {
      const mimeType = parts[0];
      base64Data = parts[1];
      
      if (mimeType.includes('png')) {
        ext = '.png';
      } else if (mimeType.includes('gif')) {
        ext = '.gif';
      } else if (mimeType.includes('webp')) {
        ext = '.webp';
      } else {
        ext = '.jpg';
      }
    } else {
      base64Data = data;
      ext = '.jpg';
    }
    
    // 解码 base64
    const buffer = Buffer.from(base64Data, 'base64');
    
    // 生成唯一文件名
    const fileName = this.generateUniqueID() + ext;
    const filePath = path.join(this.imagesDir, fileName);
    
    // 写入文件
    fs.writeFileSync(filePath, buffer);
    
    return fileName;
  }

  /**
   * 上传单张图片
   */
  uploadImage(imageData) {
    const fileName = this.saveBase64Image(imageData);
    return { filename: fileName };
  }

  /**
   * 获取图片路径
   */
  getImagePath(filename) {
    // 安全检查：防止路径遍历攻击
    if (filename.includes('..') || filename.includes('/')) {
      throw new Error('Invalid filename');
    }
    
    const filePath = path.join(this.imagesDir, filename);
    
    if (!fs.existsSync(filePath)) {
      throw new Error('Image not found');
    }
    
    return filePath;
  }

  /**
   * 获取图片 Buffer
   */
  getImage(filename) {
    const filePath = this.getImagePath(filename);
    const buffer = fs.readFileSync(filePath);
    
    // 确定 Content-Type
    const ext = path.extname(filename).toLowerCase();
    let contentType;
    switch (ext) {
      case '.png':
        contentType = 'image/png';
        break;
      case '.gif':
        contentType = 'image/gif';
        break;
      case '.webp':
        contentType = 'image/webp';
        break;
      default:
        contentType = 'image/jpeg';
    }
    
    return {
      buffer,
      contentType
    };
  }

  /**
   * 关闭数据库连接
   */
  close() {
    this.db.close();
  }
}

module.exports = DatabaseService;

