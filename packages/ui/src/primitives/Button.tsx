import React from 'react';

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...props }) => {
  return (
    <button
      {...props}
      style={{
        padding: '8px 12px',
        borderRadius: 8,
        border: '1px solid #ccc',
        background: '#0ea5e9',
        color: 'white',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
};

