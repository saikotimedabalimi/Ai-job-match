import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  Briefcase,
  FileCheck2,
  BarChart3,
  Database,
  FileText,
  ArrowLeft,
} from 'lucide-react';

export default function AdminSidebar() {
  const adminNav = [
    { name: 'Admin Dashboard', path: '/admin', icon: ShieldAlert, exact: true },
    { name: 'MongoDB Explorer', path: '/admin/database', icon: Database },
    { name: 'User Management', path: '/admin/users', icon: Users },
    { name: 'Job Postings', path: '/admin/jobs', icon: Briefcase },
    { name: 'Platform Applications', path: '/admin/applications', icon: FileCheck2 },
    { name: 'Analytics & Insights', path: '/admin/analytics', icon: BarChart3 },
    { name: 'Collection Logs', path: '/admin/collection-logs', icon: FileText },
  ];

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:flex flex-col border-r border-slate-800 bg-slate-950/80 backdrop-blur-xl p-4 min-h-[calc(100vh-4rem)]">
      <div className="p-3.5 rounded-2xl bg-cyan-950/20 border border-cyan-500/20 mb-6">
        <div className="flex items-center space-x-2 text-brand-accent">
          <ShieldAlert className="w-5 h-5" />
          <span className="font-bold text-sm tracking-wide uppercase">Admin Portal</span>
        </div>
        <p className="text-[11px] text-slate-400 mt-1">Platform monitoring and candidate administration.</p>
      </div>

      <nav className="flex-1 space-y-1">
        {adminNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border-l-4 border-brand-accent shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-slate-800">
        <NavLink
          to="/dashboard"
          className="flex items-center space-x-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit to Candidate Dashboard</span>
        </NavLink>
      </div>
    </aside>
  );
}

