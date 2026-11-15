import React from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import { useSocket } from '../context/SocketContext';
import { Bell, CheckCheck, Trash2, Sparkles, Send, Briefcase } from 'lucide-react';

export default function NotificationsPage() {
  const { notifications, unreadCount, markAllAsRead, clearNotifications } = useSocket();

  const getIcon = (type) => {
    switch (type) {
      case 'APPLICATION_CREATED':
      case 'APPLICATION_UPDATED':
        return <Send className="w-4 h-4 text-blue-400" />;
      case 'NEW_JOB_POSTED':
        return <Briefcase className="w-4 h-4 text-emerald-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-brand-primary" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
            <div>
              <span className="text-xs font-semibold text-brand-primary tracking-wider uppercase">
                Activity Stream
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 flex items-center space-x-2">
                <Bell className="w-7 h-7 text-brand-primary" />
                <span>Real-Time Notifications</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Live alerts for new jobs, application status updates, and AI recommendations.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={markAllAsRead}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center space-x-1.5 transition-colors"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Mark All Read</span>
              </button>
              <button
                onClick={clearNotifications}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 flex items-center space-x-1.5 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear All</span>
              </button>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card divide-y divide-slate-800/80">
            {notifications.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                No notifications right now. You are all caught up!
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`py-4 flex items-start space-x-3 transition-colors ${
                    !notif.read ? 'bg-indigo-950/10 -mx-6 px-6' : ''
                  }`}
                >
                  <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700/80 mt-0.5">
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-slate-200">
                      {notif.message}
                    </p>
                    <span className="text-[10px] text-slate-500 mt-1 block">
                      {new Date(notif.createdAt).toLocaleTimeString()} •{' '}
                      {new Date(notif.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}

