import React from 'react';
import './ChartLegend.css';

const ChartLegend = ({ 
  items = [
    { label: '正分', type: 'positive', color: '#4caf50' },
    { label: '负分', type: 'negative', color: '#f44336' },
  ]
}) => {
  return (
    <div className="chart-legend">
      {items.map((item, index) => (
        <span key={index} className={`chart-legend-item ${item.type}`}>
          <span className="chart-legend-dot" style={{ background: item.color }}></span>
          {item.label}
        </span>
      ))}
    </div>
  );
};

export default ChartLegend;

