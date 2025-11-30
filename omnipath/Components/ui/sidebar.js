import React from 'react';

const SidebarContext = React.createContext(null);

export function SidebarProvider({ children }) {
  const [open, setOpen] = React.useState(false);

  const toggle = () => setOpen(v => !v);
  const close = () => setOpen(false);

  return (
    <SidebarContext.Provider value={{ open, toggle, close }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function Sidebar({ children, className = '' }) {
  // Render root container — layout places this next to main content
  const ctx = React.useContext(SidebarContext);

  return (
    <>
      {/* Desktop/large screens */}
      <div className={`w-72 shrink-0 hidden md:block ${className}`}>{children}</div>

      {/* Mobile drawer - shown when provider.open is true */}
      {ctx && (
        <div
          aria-hidden={!ctx.open}
          className={`fixed inset-0 z-40 md:hidden ${ctx.open ? 'block' : 'hidden'}`}
        >
          <div className="absolute inset-0 bg-black/30" onClick={ctx.close} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white p-4 shadow-lg overflow-auto">
            {children}
          </div>
        </div>
      )}
    </>
  );
}

export function SidebarHeader({ children, className = '' }) {
  return <div className={`flex items-center ${className}`}>{children}</div>;
}

export function SidebarContent({ children, className = '' }) {
  return <div className={`px-2 ${className}`}>{children}</div>;
}

export function SidebarFooter({ children, className = '' }) {
  return <div className={`px-2 ${className}`}>{children}</div>;
}

export function SidebarGroup({ children, className = '' }) {
  return <div className={`mb-4 ${className}`}>{children}</div>;
}

export function SidebarGroupLabel({ children, className = '' }) {
  return <div className={`text-xs ${className}`}>{children}</div>;
}

export function SidebarGroupContent({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function SidebarMenu({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function SidebarMenuItem({ children, className = '' }) {
  return <div className={`block ${className}`}>{children}</div>;
}

// SidebarMenuButton supports `asChild` prop in Layout.js — pass through children
export function SidebarMenuButton({ children, asChild, className = '', ...props }) {
  if (asChild) return React.cloneElement(children, { className: `${className} ${children.props.className || ''}`, ...props });
  return (
    <button className={className} {...props}>
      {children}
    </button>
  );
}

// Mobile trigger — uses context to toggle the responsive menu
export function SidebarTrigger({ className = '' }) {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) return null; // not within provider

  return (
    <button
      aria-label="Toggle sidebar"
      onClick={ctx.toggle}
      className={`p-2 rounded-md inline-flex items-center justify-center ${className}`}
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M3 6h18v2H3zM3 11h18v2H3zM3 16h18v2H3z" />
      </svg>
    </button>
  );
}

// The mobile drawer — render as overlay when open; basic, unstyled version
export function MobileSidebar({ children }) {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) return null;

  return (
    <div
      aria-hidden={!ctx.open}
      className={`fixed inset-0 z-40 md:hidden ${ctx.open ? 'block' : 'hidden'}`}
    >
      <div
        className="absolute inset-0 bg-black/30"
        onClick={ctx.close}
      />
      <div className="absolute left-0 top-0 bottom-0 w-72 bg-white p-4 shadow-lg overflow-auto">
        {children}
      </div>
    </div>
  );
}

// default export to keep other code flexible
export default Sidebar;
