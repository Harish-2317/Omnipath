import React from 'react';

export function AlertDialog({ children }) {
  return <div>{children}</div>;
}

export function AlertDialogTrigger({ children, asChild }) {
  if (asChild && React.isValidElement(children)) return children;
  return <button>{children}</button>;
}

export function AlertDialogContent({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function AlertDialogHeader({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function AlertDialogTitle({ children, className = '' }) {
  return <h3 className={className}>{children}</h3>;
}

export function AlertDialogDescription({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function AlertDialogFooter({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function AlertDialogCancel({ children }) {
  return <button>{children}</button>;
}

export function AlertDialogAction({ children, ...props }) {
  return (
    <button {...props}>{children}</button>
  );
}

export default AlertDialog;
