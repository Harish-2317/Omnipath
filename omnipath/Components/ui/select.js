import React from 'react';

export function Select({ children, className = '', ...props }) {
  return (
    <select className={className} {...props}>
      {children}
    </select>
  );
}

export function SelectContent({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function SelectItem({ children, value, ...props }) {
  return (
    <option value={value} {...props}>
      {children}
    </option>
  );
}

export function SelectTrigger({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function SelectValue({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export default Select;
