import { useState } from 'react';

import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Search, Shield, Monitor, Bell, FileText,
  Brain, BarChart3, Settings, LogOut, ChevronLeft, ChevronRight,
  Menu, X, ShieldAlert
} from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { logout, getSession } from '@/lib/auth';
import BottomTabBar from './BottomTabBar';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/threat-hunting', label: 'Threat Hunting', icon: Search },
  { path: '/api-abuse', label: 'API Abuse Detection', icon: Shield },
  { path: '/assets', label: 'Asset Monitoring', icon: Monitor },
  { path: '/alerts', label: 'Alert Center', icon: Bell },
  { path: '/investigations', label: 'Investigations', icon: FileText },
  { path: '/ai-insights', label: 'AI Insights', icon: Brain },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const session = getSession();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-700/50">
        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
          <ShieldAlert className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="text-white font-bold text-base leading-tight">SentinelAI</div>
            <div className="text-slate-400 text-xs">SOC Platform v2.1</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ path, label, icon: Icon }) => {
          const active = location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
          return (
            <Link
              key={path}
              to={path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-slate-700 text-white border-l-2 border-blue-400 pl-[10px]'
                  : 'text-slate-400 hover:bg-slate-700/60 hover:text-slate-100'
              }`}
              title={collapsed ? label : undefined}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t border-slate-700/50 p-3">
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {session?.avatar || 'AM'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-sm font-medium truncate">{session?.name || 'Mannelli Harshini'}</div>
              <div className="text-slate-400 text-xs truncate">{session?.role || 'SOC Analyst'}</div>
            </div>
            <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 transition-colors p-1 rounded" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button onClick={handleLogout} className="w-full flex justify-center text-slate-400 hover:text-red-400 p-1" title="Logout">
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <div
        className={`hidden md:flex flex-col flex-shrink-0 transition-all duration-200 ${collapsed ? 'w-14' : 'w-60'}`}
        style={{ background: '#0F172A' }}
      >
        <SidebarContent />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-10 bg-slate-700 rounded-r text-slate-300 hover:text-white flex items-center justify-center text-xs"
          style={{ left: collapsed ? '3.5rem' : '15rem' }}
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </div>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-60 flex flex-col" style={{ background: '#0F172A' }}>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3 flex-shrink-0" style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
          <button
            className="md:hidden text-slate-600 hover:text-slate-900"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-green-50 border border-green-200 rounded-full px-3 py-1">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
            <span>Systems Operational</span>
          </div>
          <div className="text-xs text-slate-400">{new Date().toLocaleDateString('en-US', { dateStyle: 'medium' })}</div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto pb-[calc(64px+env(safe-area-inset-bottom))] md:pb-0">
          <Outlet />
        </main>
      </div>
      <BottomTabBar />
    </div>
  );
}