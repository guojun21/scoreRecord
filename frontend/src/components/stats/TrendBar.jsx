import React from 'react';
import './TrendBar.css';

const TrendBar = ({ value, label = '近期趋势' }) => {
  const isPositive = value >= 0;
  const percentage = Math.min(Math.abs(value) * 10, 100);
  const gradient = isPositive
    ? 'linear-gradient(90deg, #4caf50, #81c784)'
    : 'linear-gradient(90deg, #f44336, #e57373)';

  return (
    <div className="trend-bar-container">
      <div className="trend-bar-header">
        <span className="trend-bar-label">{label}</span>
        <span className={`trend-bar-value ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? '↑' : '↓'} {value.toFixed(1)}
        </span>
      </div>
      <div className="trend-bar-track">
        <div
          className="trend-bar-progress"
          style={{
            width: `${percentage}%`,
            background: gradient,
          }}
        />
      </div>
    </div>
  );
};

export default TrendBar;

