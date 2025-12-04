import React from 'react';
import './ChartEmpty.css';

const ChartEmpty = ({ icon = '📊', message = '暂无数据' }) => {
  return (
    <div className="chart-empty">
      <span className="chart-empty-icon">{icon}</span>
      <p className="chart-empty-message">{message}</p>
    </div>
  );
};

export default ChartEmpty;

