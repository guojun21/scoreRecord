import React from 'react';
import './Footer.css';

const Footer = ({ version = 'v1.0' }) => {
  return (
    <footer className="footer">
      <p>领导印象分记录系统 MVP {version}</p>
    </footer>
  );
};

export default Footer;

