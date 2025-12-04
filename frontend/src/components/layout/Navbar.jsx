import React from 'react';
import './Navbar.css';

const Navbar = ({ title = '领导印象分记录系统' }) => {
  const today = new Date().toLocaleDateString('zh-CN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="navbar-brand">
          <span className="navbar-icon">📊</span>
          <span className="navbar-title">{title}</span>
        </div>
        <div className="navbar-info">
          <span className="navbar-date">{today}</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

