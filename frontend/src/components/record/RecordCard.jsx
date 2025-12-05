import React, { useState, useEffect, useRef } from 'react';
import { Card, Badge, Divider, ImageViewer } from '../common';
import { api } from '../../api';
import './RecordCard.css';

// 格式化显示时间（友好格式）
const formatDisplayDateTime = (dateTimeStr) => {
  if (!dateTimeStr) return '';
  
  // 处理不同格式的时间字符串
  const date = new Date(dateTimeStr.replace('T', ' ').replace(/-/g, '/'));
  if (isNaN(date.getTime())) {
    // 如果解析失败，直接返回原字符串
    return dateTimeStr;
  }
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  // 如果时间是 00:00:00，只显示日期
  if (hours === '00' && minutes === '00' && seconds === '00') {
    return `${year}-${month}-${day}`;
  }
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// 格式化为 datetime-local 输入格式
const formatForInput = (dateTimeStr) => {
  if (!dateTimeStr) return '';
  
  const date = new Date(dateTimeStr.replace('T', ' ').replace(/-/g, '/'));
  if (isNaN(date.getTime())) {
    return dateTimeStr;
  }
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
};

// 解析图片列表
const parseImages = (imagesStr) => {
  if (!imagesStr || imagesStr.trim() === '') return [];
  return imagesStr.split(',').filter(s => s.trim() !== '');
};

const RecordCard = ({ record, index = 0, onUpdateRecord }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editDateTime, setEditDateTime] = useState(formatForInput(record.event_date));
  const [editContent, setEditContent] = useState(record.content);
  const [editScore, setEditScore] = useState(record.score_change);
  const [editImages, setEditImages] = useState(parseImages(record.images));
  const [newImages, setNewImages] = useState([]); // 新上传的 base64 图片
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [imageUrls, setImageUrls] = useState({}); // 缓存图片 URL
  const fileInputRef = useRef(null);
  const isPositive = record.score_change >= 0;
  const images = parseImages(record.images);

  // 加载图片 URL
  useEffect(() => {
    const loadImageUrls = async () => {
      const urls = {};
      for (const img of images) {
        if (!imageUrls[img]) {
          const url = await api.getImageUrl(img);
          if (url) {
            urls[img] = url;
          }
        }
      }
      if (Object.keys(urls).length > 0) {
        setImageUrls(prev => ({ ...prev, ...urls }));
      }
    };
    loadImageUrls();
  }, [images.join(',')]);

  // 当 record 变化时，同步更新编辑状态
  useEffect(() => {
    if (!isEditing) {
      setEditDateTime(formatForInput(record.event_date));
      setEditContent(record.content);
      setEditScore(record.score_change);
      setEditImages(parseImages(record.images));
      setNewImages([]);
    }
  }, [record, isEditing]);

  const handleStartEdit = (e) => {
    // 阻止图片点击时触发编辑
    if (e.target.closest('.record-images-preview')) return;
    
    if (onUpdateRecord) {
      setEditDateTime(formatForInput(record.event_date));
      setEditContent(record.content);
      setEditScore(record.score_change);
      setEditImages(parseImages(record.images));
      setNewImages([]);
      setIsEditing(true);
    }
  };

  // 打开图片查看器
  const handleImageClick = (e, imageIndex) => {
    e.stopPropagation();
    setViewerIndex(imageIndex);
    setViewerOpen(true);
  };

  // 获取图片 URL（从缓存或返回占位）
  const getImageUrl = (imageName) => {
    return imageUrls[imageName] || '';
  };

  const handleSave = async () => {
    if (onUpdateRecord) {
      const updates = {};
      
      // 检查哪些字段有变化
      if (editDateTime !== formatForInput(record.event_date)) {
        updates.event_date = editDateTime;
      }
      if (editContent !== record.content) {
        updates.content = editContent;
      }
      if (editScore !== record.score_change) {
        updates.score_change = parseInt(editScore, 10);
      }
      
      // 处理图片变化
      const originalImages = parseImages(record.images);
      const imagesChanged = 
        editImages.length !== originalImages.length ||
        editImages.some((img, i) => img !== originalImages[i]) ||
        newImages.length > 0;
      
      if (imagesChanged) {
        // 上传新图片并获取文件名
        const uploadedNames = [];
        for (const base64 of newImages) {
          try {
            const result = await api.uploadImage(base64);
            if (result.filename) {
              uploadedNames.push(result.filename);
            }
          } catch (err) {
            console.error('Failed to upload image', err);
          }
        }
        // 合并保留的旧图片和新上传的图片
        updates.images = [...editImages, ...uploadedNames].join(',');
      }
      
      // 只有有变化时才调用更新
      if (Object.keys(updates).length > 0) {
        onUpdateRecord(record.id, updates);
      }
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditDateTime(formatForInput(record.event_date));
    setEditContent(record.content);
    setEditScore(record.score_change);
    setEditImages(parseImages(record.images));
    setNewImages([]);
    setIsEditing(false);
  };

  // 编辑模式：移除已有图片
  const handleRemoveExistingImage = (index) => {
    setEditImages(prev => prev.filter((_, i) => i !== index));
  };

  // 编辑模式：移除新图片
  const handleRemoveNewImage = (index) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
  };

  // 编辑模式：添加新图片
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          setNewImages(prev => [...prev, ev.target.result]);
        };
        reader.readAsDataURL(file);
      }
    });
    e.target.value = '';
  };

  // 编辑模式：粘贴图片
  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => {
            setNewImages(prev => [...prev, ev.target.result]);
          };
          reader.readAsDataURL(file);
        }
        e.preventDefault();
        break;
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleCancel();
    }
    // 在 textarea 中不响应 Enter 保存，允许换行
  };

  const handleScoreKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <Card
        className="record-card animate editing"
        style={{ animationDelay: `${index * 0.08}s` }}
        onPaste={handlePaste}
      >
        <div className="record-card-edit-form">
          {/* 时间编辑 */}
          <div className="record-edit-row">
            <label className="record-edit-label">📅 时间</label>
            <input
              type="datetime-local"
              step="1"
              className="record-edit-input"
              value={editDateTime}
              onChange={(e) => setEditDateTime(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          
          {/* 分数编辑 */}
          <div className="record-edit-row">
            <label className="record-edit-label">🎯 分数</label>
            <input
              type="number"
              className="record-edit-input score-input"
              value={editScore}
              onChange={(e) => setEditScore(e.target.value)}
              onKeyDown={handleScoreKeyDown}
              placeholder="输入分数变化，如 +3 或 -2"
            />
          </div>
          
          {/* 内容编辑 */}
          <div className="record-edit-row">
            <label className="record-edit-label">📝 内容</label>
            <textarea
              className="record-edit-textarea"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={3}
              placeholder="描述事件内容..."
            />
          </div>
          
          {/* 图片编辑 */}
          <div className="record-edit-row">
            <label className="record-edit-label">📷 图片</label>
            <div className="record-edit-images">
              {/* 已有图片 */}
              {editImages.map((img, idx) => (
                <div key={`existing-${idx}`} className="record-edit-image-item">
                  <img src={getImageUrl(img)} alt={`图片 ${idx + 1}`} />
                  <button 
                    type="button"
                    className="record-edit-image-remove"
                    onClick={() => handleRemoveExistingImage(idx)}
                  >
                    ✕
                  </button>
                </div>
              ))}
              {/* 新上传的图片 */}
              {newImages.map((img, idx) => (
                <div key={`new-${idx}`} className="record-edit-image-item new">
                  <img src={img} alt={`新图片 ${idx + 1}`} />
                  <button 
                    type="button"
                    className="record-edit-image-remove"
                    onClick={() => handleRemoveNewImage(idx)}
                  >
                    ✕
                  </button>
                  <span className="new-badge">新</span>
                </div>
              ))}
              {/* 添加按钮 */}
              <div 
                className="record-edit-image-add"
                onClick={() => fileInputRef.current?.click()}
              >
                <span>+</span>
                <span className="add-hint">添加图片</span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                style={{ display: 'none' }}
              />
            </div>
            <p className="record-edit-image-tip">💡 也可以直接 Ctrl+V 粘贴截图</p>
          </div>
          
          {/* 操作按钮 */}
          <div className="record-edit-actions">
            <button 
              className="record-edit-btn save" 
              onClick={handleSave}
            >
              ✓ 保存
            </button>
            <button 
              className="record-edit-btn cancel" 
              onClick={handleCancel}
            >
              ✕ 取消
            </button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card
        className={`record-card animate ${onUpdateRecord ? 'clickable' : ''}`}
        style={{ animationDelay: `${index * 0.08}s` }}
        onClick={handleStartEdit}
      >
        <div className="record-card-header">
          <div 
            className={`record-card-date ${onUpdateRecord ? 'editable' : ''}`}
            title={onUpdateRecord ? '点击编辑记录' : ''}
          >
            <span className="record-card-date-icon">📅</span>
            <span className="record-card-date-text">
              {formatDisplayDateTime(record.event_date)}
            </span>
            {onUpdateRecord && <span className="record-card-edit-hint">✏️</span>}
          </div>
          <Badge variant={isPositive ? 'success' : 'danger'} size="medium">
            {record.score_change > 0 ? '+' : ''}{record.score_change}
          </Badge>
        </div>
        
        <Divider />
        
        <p className="record-card-content">{record.content}</p>
        
        {/* 图片预览区域 */}
        {images.length > 0 && (
          <div className="record-images-preview">
            {images.map((img, idx) => (
              <div 
                key={idx} 
                className="record-image-thumb"
                onClick={(e) => handleImageClick(e, idx)}
              >
                <img src={getImageUrl(img)} alt={`截图 ${idx + 1}`} />
                <div className="record-image-overlay">
                  <span>🔍</span>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <div className="record-card-footer">
          <span className="record-card-total">
            累计分: <strong>{record.total_score}</strong>
          </span>
        </div>
      </Card>

      {/* 图片查看器弹窗 */}
      {viewerOpen && (
        <ImageViewer
          images={images.map(img => imageUrls[img] || img)}
          initialIndex={viewerIndex}
          onClose={() => setViewerOpen(false)}
        />
      )}
    </>
  );
};

export default RecordCard;
