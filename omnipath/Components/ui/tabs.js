import React from 'react';

export function Tabs({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function TabsList({ children, className = '' }) {
  return <div className={`flex ${className}`}>{children}</div>;
}

export function TabsTrigger({ children, className = '', onClick, ...props }) {
  return (
    <button onClick={onClick} className={className} {...props}>
      {children}
    </button>
  );
}

export function TabsContent({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export default Tabs;
