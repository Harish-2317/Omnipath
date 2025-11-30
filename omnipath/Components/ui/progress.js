import React from 'react';

export function Progress({ value = 0, className = '', ...props }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={`w-full bg-gray-200 rounded ${className}`} {...props}>
      <div style={{ width: `${pct}%` }} className="bg-blue-500 h-2 rounded" />
    </div>
  );
}

export default Progress;
