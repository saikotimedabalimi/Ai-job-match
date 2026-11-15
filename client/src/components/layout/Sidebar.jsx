import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Compass,
  Sparkles,
  Kanban,
  FileText,
  UserCheck,
  Bookmark,
  Bell,
  Settings,
  Shield,
  LogOut,
  TrendingUp,
} from 'lucide-react';

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth();
  const completion = user?.profile?.profileCompletion || 20;

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Recommendations', path: '/recommendations', icon: Sparkles, badge: 'AI' },
    { name: 'AI Career Advisor', path: '/career-advisor', icon: TrendingUp },
    { name: 'Application Tracker', path: '/applications', icon: Kanban },
    { name: 'Explore Jobs', path: '/jobs', icon: Compass },
    { name: 'Saved Bookmarks', path: '/saved-jobs', icon: Bookmark },
    { name: 'Profile & Skills', path: '/profile', icon: UserCheck },
    { name: 'Resume Manager', path: '/resume', icon: FileText },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:flex flex-col border-r border-slate-800 bg-slate-950/70 backdrop-blur-xl p-4 min-h-[calc(100vh-4rem)]">
      {/* User Quick Profile Card */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-900/50 border border-slate-800 mb-6 shadow-soft-card">
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-brand-primary via-brand-secondary to-brand-accent p-0.5">
            <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center font-bold text-white uppercase text-base">
              {user?.name ? user.name.charAt(0) : 'U'}
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-white truncate">{user?.name}</h4>
            <p className="text-xs text-indigo-400 truncate">
              {user?.profile?.targetRole || 'Software Candidate'}
            </p>
          </div>
        </div>

        {/* Profile Completion Bar */}
        <div className="mt-4 pt-3 border-t border-slate-800/80">
          <div className="flex justify-between items-center text-xs mb-1.5">
            <span className="text-slate-400">Profile Readiness</span>
            <span className="font-semibold text-brand-accent">{completion}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent transition-all duration-500"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-primary/20 to-brand-secondary/10 text-white border-l-4 border-brand-primary shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`
              }
            >
              <div className="flex items-center space-x-3">
                <Icon className="w-4 h-4 text-slate-400 group-hover:text-white" />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}

        {isAdmin && (
          <div className="pt-3 mt-3 border-t border-slate-800">
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border-l-4 border-brand-accent'
                    : 'text-cyan-400/80 hover:text-cyan-300 hover:bg-slate-900/60'
                }`
              }
            >
              <Shield className="w-4 h-4" />
              <span>Admin Management</span>
            </NavLink>
          </div>
        )}
      </nav>

      {/* Logout button */}
      <div className="pt-4 border-t border-slate-800">
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-400/90 hover:text-red-300 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

