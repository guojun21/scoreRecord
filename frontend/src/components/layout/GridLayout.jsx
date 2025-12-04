import React from 'react';
import './GridLayout.css';

const GridLayout = ({ children }) => {
  return <div className="grid-row">{children}</div>;
};

GridLayout.LeftColumn = ({ children }) => (
  <div className="col-left">{children}</div>
);

GridLayout.MiddleColumn = ({ children }) => (
  <div className="col-middle">{children}</div>
);

GridLayout.RightColumn = ({ children }) => (
  <div className="col-right">{children}</div>
);

export default GridLayout;

