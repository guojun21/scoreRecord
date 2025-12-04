import React, { useState, useEffect, useRef } from 'react';
import { Card, Button } from '../common';
import './RecordForm.css';

// 格式化当前时间为 datetime-local 格式
const formatDateTimeLocal = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
};

// 格式化时间显示
const formatTimeDisplay = (date) => {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
};

const RecordForm = ({ onSubmit, disabled = false }) => {
  const [dateTime, setDateTime] = useState(formatDateTimeLocal(new Date()));
  const [content, setContent] = useState('');
  const [score, setScore] = useState(0);
  const [liveTime, setLiveTime] = useState(new Date());
  const [useRealtime, setUseRealtime] = useState(true);
  const [images, setImages] = useState([]); // base64 图片数组
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);

  // 实时时钟，每秒更新
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setLiveTime(now);
      // 如果启用了实时模式，同步更新输入框
      if (useRealtime) {
        setDateTime(formatDateTimeLocal(now));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [useRealtime]);

  // 用户手动修改时间时，关闭实时模式
  const handleDateTimeChange = (e) => {
    setUseRealtime(false);
    setDateTime(e.target.value);
  };

  // 点击实时时钟，切换回实时模式
  const handleLiveTimeClick = () => {
    setUseRealtime(true);
    setDateTime(formatDateTimeLocal(new Date()));
  };

  // 处理图片粘贴 (Ctrl+V)
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            readFileAsBase64(file);
          }
          e.preventDefault();
          break;
        }
      }
    };

    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, []);

  // 读取文件为 base64
  const readFileAsBase64 = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setImages(prev => [...prev, e.target.result]);
    };
    reader.readAsDataURL(file);
  };

  // 处理文件选择
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        readFileAsBase64(file);
      }
    });
    // 清空 input 以便重复选择同一文件
    e.target.value = '';
  };

  // 处理拖放
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZoneRef.current?.classList.remove('dragover');

    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        readFileAsBase64(file);
      }
    });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZoneRef.current?.classList.add('dragover');
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZoneRef.current?.classList.remove('dragover');
  };

  // 移除图片
  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim() || score === 0) return;

    // 提交时使用当前选择的时间（如果是实时模式，使用最新时间）
    const submitDateTime = useRealtime ? formatDateTimeLocal(new Date()) : dateTime;

    onSubmit({
      date: submitDateTime,
      content: content.trim(),
      score: parseInt(score),
      images: images, // 添加图片
    });

    // Reset form
    setContent('');
    setScore(0);
    setImages([]);
    setUseRealtime(true);
    setDateTime(formatDateTimeLocal(new Date()));
  };

  return (
    <Card className="record-form-card">
      <Card.Body>
        <div className="record-form-header">
          <Card.Subtitle>添加新记录</Card.Subtitle>
          <div 
            className={`live-clock ${useRealtime ? 'active' : ''}`}
            onClick={handleLiveTimeClick}
            title={useRealtime ? '实时时间（点击输入框可手动修改）' : '点击恢复实时时间'}
          >
            <span className="live-clock-icon">⏱️</span>
            <span className="live-clock-time">{formatTimeDisplay(liveTime)}</span>
            {useRealtime && <span className="live-indicator"></span>}
          </div>
        </div>
        <form className="record-form" onSubmit={handleSubmit}>
          <div className="record-form-row">
            <div className="datetime-wrapper">
              <input
                ref={inputRef}
                type="datetime-local"
                step="1"
                className="record-form-input record-form-datetime"
                value={dateTime}
                onChange={handleDateTimeChange}
                required
                disabled={disabled}
              />
              {useRealtime && (
                <span className="realtime-badge">实时</span>
              )}
            </div>
            <input
              type="text"
              className="record-form-input record-form-content"
              placeholder="事件内容 (如: 迟到, 获得表扬)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              disabled={disabled}
            />
            <input
              type="number"
              className="record-form-input record-form-score"
              placeholder="+/-分"
              value={score}
              onChange={(e) => setScore(parseInt(e.target.value) || 0)}
              required
              disabled={disabled}
            />
            <Button type="submit" variant="primary" disabled={disabled}>
              ✏️ 提交
            </Button>
          </div>
          
          {/* 图片上传区域 */}
          <div 
            ref={dropZoneRef}
            className="image-upload-zone"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
            <div className="image-upload-hint">
              <span className="image-upload-icon">📷</span>
              <span>点击上传图片、拖放或 Ctrl+V 粘贴截图</span>
            </div>
          </div>

          {/* 图片预览 */}
          {images.length > 0 && (
            <div className="image-preview-list">
              {images.map((img, index) => (
                <div key={index} className="image-preview-item">
                  <img src={img} alt={`预览 ${index + 1}`} />
                  <button 
                    type="button"
                    className="image-remove-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage(index);
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </form>
      </Card.Body>
    </Card>
  );
};

export default RecordForm;

