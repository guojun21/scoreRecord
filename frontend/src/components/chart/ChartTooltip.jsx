import React from 'react';
import './ChartTooltip.css';

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) {
    return null;
  }

  const data = payload[0].payload;
  const isPositive = data.score >= 0;

  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-date">{label}</p>
      <p className="chart-tooltip-score">
        累计分:{' '}
        <span className={isPositive ? 'positive' : 'negative'}>
          {isPositive ? '+' : ''}{data.score}
        </span>
      </p>
      {data.content && (
        <p className="chart-tooltip-content">{data.content}</p>
      )}
    </div>
  );
};

export default ChartTooltip;

