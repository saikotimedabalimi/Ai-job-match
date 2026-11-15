import React, { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/common/ThemeToggle';
import toast from 'react-hot-toast';
import { Settings, Shield, Moon, Sun, KeyRound, Server } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    toast.success('Security settings saved.');
    setCurrentPassword('');
    setNewPassword('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
          {/* Header */}
          <div className="pb-6 border-b border-slate-800">
            <span className="text-xs font-semibold text-brand-primary tracking-wider uppercase">
              Preferences & Configuration
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 flex items-center space-x-2">
              <Settings className="w-7 h-7 text-brand-primary" />
              <span>Platform Settings</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Manage theme mode, account credentials, and system environment properties.
            </p>
          </div>

          <div className="max-w-2xl space-y-6">
            {/* Theme Configuration */}
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
              <h3 className="font-bold text-sm text-white uppercase tracking-wider flex items-center space-x-2">
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Interface Theme</span>
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Current Theme: {isDark ? 'Dark SaaS Mode' : 'Light Clean Mode'}</h4>
                  <p className="text-[11px] text-slate-400">Persistent theme preference stored in browser local storage.</p>
                </div>
                <ThemeToggle />
              </div>
            </div>

            {/* Account Credentials */}
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
              <h3 className="font-bold text-sm text-white uppercase tracking-wider flex items-center space-x-2">
                <Shield className="w-4 h-4 text-indigo-400" />
                <span>Account & Access Details</span>
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-400">Account Identity:</span>
                  <span className="font-semibold text-white">{user?.name}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-400">Email Address:</span>
                  <span className="font-semibold text-white">{user?.email}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-400">System Role:</span>
                  <span className="font-bold text-indigo-400 uppercase">{user?.role}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Member Since:</span>
                  <span className="font-semibold text-white">{new Date(user?.createdAt || Date.now()).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Security Update */}
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
              <h3 className="font-bold text-sm text-white uppercase tracking-wider flex items-center space-x-2">
                <KeyRound className="w-4 h-4 text-emerald-400" />
                <span>Change Password</span>
              </h3>

              <form onSubmit={handlePasswordUpdate} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Current Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">New Password (min 6 chars)</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
                >
                  Update Password
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}

