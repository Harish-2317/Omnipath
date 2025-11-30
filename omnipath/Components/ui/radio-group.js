import React from 'react';

export function RadioGroup({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function RadioGroupItem({ value, checked, onChange, className = '', ...props }) {
  return (
    <input
      type="radio"
      value={value}
      checked={checked}
      onChange={onChange}
      className={className}
      {...props}
    />
  );
}

export default RadioGroup;
