import React from 'react';

export function Button({ children, className = '', variant, size, asChild, ...props }) {
  const classes = `inline-flex items-center justify-center ${className}`;
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, { className: `${classes} ${children.props.className || ''}`, ...props });
  }
  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}

export default Button;
