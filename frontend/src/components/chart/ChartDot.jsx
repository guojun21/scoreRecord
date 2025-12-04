import React from 'react';

const ChartDot = (props) => {
  const { cx, cy, payload } = props;
  
  if (!cx || !cy) return null;
  
  const isPositive = payload.score >= 0;
  const color = isPositive ? '#4caf50' : '#f44336';

  return (
    <circle
      cx={cx}
      cy={cy}
      r={6}
      fill={color}
      stroke="#fff"
      strokeWidth={2}
      style={{
        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))',
        transition: 'all 0.2s ease',
      }}
    />
  );
};

export default ChartDot;

