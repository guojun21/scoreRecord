import React, { useEffect, useRef, useCallback } from 'react';
import { GridStack } from 'gridstack';
import 'gridstack/dist/gridstack.min.css';
import './Dashboard.css';

/**
 * 可拖拽的 Dashboard 布局组件
 * 基于 GridStack 实现卡片的自由拖拽和调整大小
 * 
 * @param {Array} items - 卡片配置数组，每个卡片包含 id, content, x, y, w, h, minW, minH
 * @param {Function} onLayoutChange - 布局变化时的回调
 * @param {Array} savedLayout - 保存的布局配置
 */
const Dashboard = ({ items, onLayoutChange, savedLayout }) => {
  const gridRef = useRef(null);
  const gridInstance = useRef(null);
  const isInitialized = useRef(false);
  const widgetRefs = useRef({});

  // 验证单个布局项是否有效
  const isValidLayoutItem = (item) => {
    return item && 
      typeof item.w === 'number' && item.w >= 1 &&
      typeof item.h === 'number' && item.h >= 1 &&
      typeof item.x === 'number' && item.x >= 0 &&
      typeof item.y === 'number' && item.y >= 0;
  };

  // 验证布局数据是否有效
  const isValidLayout = (layout) => {
    if (!layout || !Array.isArray(layout) || layout.length === 0) {
      return false;
    }
    return layout.some(item => isValidLayoutItem(item));
  };

  // 获取合并后的布局项
  const getMergedItem = (defaultItem) => {
    if (!isValidLayout(savedLayout)) {
      return defaultItem;
    }
    const savedItem = savedLayout.find(s => s.id === defaultItem.id);
    if (savedItem && isValidLayoutItem(savedItem)) {
      return {
        ...defaultItem,
        x: savedItem.x,
        y: savedItem.y,
        w: Math.max(savedItem.w, defaultItem.minW || 1),
        h: Math.max(savedItem.h, defaultItem.minH || 1),
      };
    }
    return defaultItem;
  };

  // ref callback - 在元素挂载时立即设置属性
  const setWidgetRef = useCallback((el, item) => {
    if (el) {
      const merged = getMergedItem(item);
      el.setAttribute('gs-id', item.id);
      el.setAttribute('gs-x', String(merged.x));
      el.setAttribute('gs-y', String(merged.y));
      el.setAttribute('gs-w', String(merged.w));
      el.setAttribute('gs-h', String(merged.h));
      if (item.minW) el.setAttribute('gs-min-w', String(item.minW));
      if (item.minH) el.setAttribute('gs-min-h', String(item.minH));
      widgetRefs.current[item.id] = el;
    }
  }, [savedLayout]);

  // 初始化 GridStack
  useEffect(() => {
    let rafId;
    const initGrid = () => {
      if (!gridRef.current || isInitialized.current) return;

      // 检查所有 widget 是否都已设置好属性
      const gridItems = gridRef.current.querySelectorAll('.grid-stack-item');
      const allReady = Array.from(gridItems).every(el => el.hasAttribute('gs-w'));
      
      if (!allReady || gridItems.length !== items.length) {
        rafId = requestAnimationFrame(initGrid);
        return;
      }

      // 初始化 GridStack
      gridInstance.current = GridStack.init({
        column: 12,
        cellHeight: 80,
        minRow: 1,
        margin: 12,
        float: true,
        disableOneColumnMode: true,
        animate: true,
        staticGrid: false,
      }, gridRef.current);

      // 让 GridStack 识别已有的 DOM 元素
      gridItems.forEach((el) => {
        gridInstance.current.makeWidget(el);
      });

      // 监听变化并保存
      gridInstance.current.on('change', (event, changedItems) => {
        const currentLayout = gridInstance.current.save(false);
        if (onLayoutChange) {
          onLayoutChange(currentLayout);
        }
      });

      isInitialized.current = true;
    };

    rafId = requestAnimationFrame(initGrid);

    return () => {
      cancelAnimationFrame(rafId);
      if (gridInstance.current) {
        gridInstance.current.destroy(false);
        gridInstance.current = null;
        isInitialized.current = false;
      }
    };
  }, [items.length]);

  // 当 savedLayout 从后端加载完成后，更新布局位置
  useEffect(() => {
    if (!gridInstance.current || !isInitialized.current) return;
    if (!isValidLayout(savedLayout)) {
      return;
    }
    
    gridInstance.current.batchUpdate();
    items.forEach((defaultItem) => {
      const savedItem = savedLayout.find(s => s.id === defaultItem.id);
      const el = widgetRefs.current[defaultItem.id];
      
      if (el && savedItem && isValidLayoutItem(savedItem)) {
        gridInstance.current.update(el, {
          x: savedItem.x,
          y: savedItem.y,
          w: Math.max(savedItem.w, defaultItem.minW || 1),
          h: Math.max(savedItem.h, defaultItem.minH || 1),
        });
      }
    });
    gridInstance.current.batchUpdate(false);
  }, [savedLayout, items]);

  return (
    <div className="grid-stack" ref={gridRef}>
      {items.map((item) => (
        <div 
          key={item.id}
          ref={(el) => setWidgetRef(el, item)}
          className="grid-stack-item"
        >
          <div className="grid-stack-item-content card-container">
            {item.content}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Dashboard;

