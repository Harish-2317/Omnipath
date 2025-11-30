// src/components/Layout.tsx
import React, { ReactNode, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Target,
  Map,
  Trophy,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../lib/auth';

type LayoutProps = {
  children: ReactNode;
};

type NavItem = {
  title: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
};

const navItems: NavItem[] = [
  { title: 'Dashboard',        path: '/dashboard',         icon: Home },
  { title: 'Career Match',     path: '/careers',           icon: Target },
  { title: 'Learning Roadmap', path: '/roadmap',           icon: Map },
  { title: 'Badges',           path: '/badges',            icon: Trophy },
  { title: 'Profile',          path: '/profile',           icon: User },
];

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (path: string) => {
    if (location.pathname !== path) navigate(path);
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
    setMobileOpen(false);
  };

  const SidebarContent = (
    <>
      {/* Desktop Sidebar Header */}
      <div className="px-6 py-4 border-b flex items-center gap-2">
        <img
          src="src\favicon.jpeg"
          alt="OmniPath Logo"
          className="w-10 h-10 object-cover rounded-full border border-indigo-500"
        />
        <div>
          <div className="text-xl font-bold tracking-tight">
            Omni<span className="text-indigo-600">Path</span>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ title, path, icon: Icon }) => {
          const active = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => handleNavClick(path)}
              className={
                'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ' +
                (active
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900')
              }
            >
              <Icon className="w-5 h-5" />
              <span>{title}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition"
        >
          <LogOut className="w-5 h-5" />
          <span>Log out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-gray-900">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-white/80 backdrop-blur shadow-sm">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-opacity ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />

        <aside
          className={`absolute left-0 top-0 bottom-0 w-64 bg-white shadow-xl flex flex-col transform transition-transform duration-200 ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Drawer Header */}
          {/* <div className="flex items-center justify-between px-4 py-3 border-b">
            <div className="flex items-center gap-2">
              <img
                src="src\favicon.jpeg"
                alt="OmniPath Logo"
                className="w-9 h-9 object-cover rounded-full border border-indigo-500"
              />
              <span className="text-lg font-semibold">
                Omni<span className="text-indigo-600">Path</span>
              </span>
            </div>
            <button
              onClick={() => setMobileOpen(false)}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div> */}
          {SidebarContent}
        </aside>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Mobile Top Bar */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 border-b bg-white/80 backdrop-blur z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <img
              src="src\favicon.jpeg"
              alt="OmniPath Logo"
              className="w-9 h-9 object-cover rounded-full border border-indigo-500"
            />
            <span className="text-lg font-semibold">
              Omni<span className="text-indigo-600">Path</span>
            </span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
