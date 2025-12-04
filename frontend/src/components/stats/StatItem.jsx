import React from 'react';
import './StatItem.css';

const StatItem = ({ value, label, variant = 'default' }) => {
  return (
    <div className="stat-item">
      <span className={`stat-item-value ${variant}`}>{value}</span>
      <span className="stat-item-label">{label}</span>
    </div>
  );
};

export default StatItem;

