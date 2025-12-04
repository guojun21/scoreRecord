import React from 'react';
import './Divider.css';

const Divider = ({ className = '', vertical = false }) => {
  return (
    <hr className={`divider ${vertical ? 'divider-vertical' : ''} ${className}`} />
  );
};

export default Divider;

