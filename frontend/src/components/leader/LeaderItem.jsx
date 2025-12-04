import React from 'react';
import { Avatar } from '../common';
import './LeaderItem.css';

const LeaderItem = ({ leader, isActive, onClick }) => {
  return (
    <div
      className={`leader-item ${isActive ? 'active' : ''}`}
      onClick={onClick}
    >
      <Avatar name={leader.name} size="medium" />
      <div className="leader-item-info">
        <span className="leader-item-name">{leader.name}</span>
        {leader.position && (
          <span className="leader-item-position">{leader.position}</span>
        )}
      </div>
    </div>
  );
};

export default LeaderItem;

