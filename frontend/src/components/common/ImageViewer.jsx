import React, { useState, useEffect } from 'react';
import './ImageViewer.css';

const API_BASE = 'http://localhost:58231/api';

const ImageViewer = ({ images, initialIndex = 0, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex(prev => (prev > 0 ? prev - 1 : images.length - 1));
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex(prev => (prev < images.length - 1 ? prev + 1 : 0));
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [images.length, onClose]);

  const getImageUrl = (image) => {
    // 如果是 base64，直接返回
    if (image.startsWith('data:')) {
      return image;
    }
    // 否则是文件名，构建 API URL
    return `${API_BASE}/images/${image}`;
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : images.length - 1));
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev < images.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="image-viewer-overlay" onClick={onClose}>
      <div className="image-viewer-container" onClick={e => e.stopPropagation()}>
        {/* 画框效果 */}
        <div className="image-frame">
          <div className="image-frame-inner">
            <img 
              src={getImageUrl(images[currentIndex])} 
              alt={`图片 ${currentIndex + 1}`}
            />
          </div>
          
          {/* 装饰角 */}
          <div className="frame-corner top-left"></div>
          <div className="frame-corner top-right"></div>
          <div className="frame-corner bottom-left"></div>
          <div className="frame-corner bottom-right"></div>
        </div>

        {/* 关闭按钮 */}
        <button className="image-viewer-close" onClick={onClose}>
          ✕
        </button>

        {/* 导航按钮 */}
        {images.length > 1 && (
          <>
            <button className="image-viewer-nav prev" onClick={handlePrev}>
              ‹
            </button>
            <button className="image-viewer-nav next" onClick={handleNext}>
              ›
            </button>
            
            {/* 指示器 */}
            <div className="image-viewer-indicators">
              {images.map((_, index) => (
                <span 
                  key={index}
                  className={`indicator ${index === currentIndex ? 'active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex(index);
                  }}
                />
              ))}
            </div>
          </>
        )}

        {/* 奖励标签 */}
        <div className="award-ribbon">
          <span>🏆 荣誉时刻</span>
        </div>
      </div>
    </div>
  );
};

export default ImageViewer;

