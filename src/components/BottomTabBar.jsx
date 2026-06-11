import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Bell, Monitor, Settings } from 'lucide-react';

const tabs = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/alerts', label: 'Alerts', icon: Bell },
  { path: '/assets', label: 'Assets', icon: Monitor },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function BottomTabBar() {
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white border-t border-slate-200 flex"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {tabs.map(({ path, label, icon: Icon }) => {
        const active = location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
        return (
          <Link
            key={path}
            to={path}
            className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-1 transition-colors min-h-[56px] ${
              active ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-xs font-medium">{label}</span>
            {active && <div className="absolute bottom-0" style={{ bottom: 'env(safe-area-inset-bottom)' }} />}
          </Link>
        );
      })}
    </nav>
  );
}