import React from 'react';
import './Avatar.css';

const Avatar = ({
  name = '',
  src,
  size = 'medium',
  className = '',
  ...props
}) => {
  const initial = name.charAt(0).toUpperCase();
  const sizeClass = `avatar-${size}`;

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`avatar ${sizeClass} ${className}`}
        {...props}
      />
    );
  }

  return (
    <div className={`avatar ${sizeClass} ${className}`} {...props}>
      {initial}
    </div>
  );
};

export default Avatar;

