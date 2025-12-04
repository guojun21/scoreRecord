import React from 'react';
import './Card.css';

const Card = ({ children, className = '', variant = '', ...props }) => {
  const classes = ['card', 'card-round', className, variant].filter(Boolean).join(' ');
  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

Card.Header = ({ children, className = '' }) => (
  <div className={`card-header ${className}`}>{children}</div>
);

Card.Body = ({ children, className = '' }) => (
  <div className={`card-body ${className}`}>{children}</div>
);

Card.Title = ({ children, className = '' }) => (
  <h3 className={`card-title ${className}`}>{children}</h3>
);

Card.Subtitle = ({ children, className = '' }) => (
  <h6 className={`card-subtitle ${className}`}>{children}</h6>
);

export default Card;

