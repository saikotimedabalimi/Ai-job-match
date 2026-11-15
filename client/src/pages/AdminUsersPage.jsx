import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import AdminSidebar from '../components/layout/AdminSidebar';
import Footer from '../components/layout/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import ConfirmModal from '../components/common/ConfirmModal';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  Users,
  Search,
  CheckCircle,
  XCircle,
  Shield,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

export default function AdminUsersPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  // Status toggle confirmation
  const [targetUser, setTargetUser] = useState(null);
  const [selectedUserDetail, setSelectedUserDetail] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminAPI.getUsers({
        search,
        role: roleFilter,
        status: statusFilter,
        page,
        limit: 10,
      });
      setUsers(res.users || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err.message || 'Failed to load user accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, roleFilter, statusFilter, page]);

  const handleToggleStatus = async () => {
    if (!targetUser) return;
    try {
      const newStatus = !targetUser.isActive;
      await adminAPI.updateUserStatus(targetUser._id, { isActive: newStatus });
      toast.success(`User ${targetUser.name} is now ${newStatus ? 'Active' : 'Disabled'}`);
      setTargetUser(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.message || 'Failed to update user status.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <AdminSidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
            <div>
              <span className="text-xs font-semibold text-brand-accent tracking-wider uppercase">
                Identity & Access Control
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 flex items-center space-x-2">
                <Users className="w-7 h-7 text-brand-accent" />
                <span>User Account Management</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Manage candidate accounts, view profile details, and toggle active/disabled states.
              </p>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="w-full sm:w-80 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search candidates by name or email..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
              >
                <option value="All">All Roles</option>
                <option value="user">Candidate (User)</option>
                <option value="admin">Administrator</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active Only</option>
                <option value="Disabled">Disabled Only</option>
              </select>
            </div>
          </div>

          {error && <ErrorMessage message={error} onRetry={fetchUsers} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Loading user database..." />
          ) : (
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card overflow-x-auto space-y-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="pb-3">Candidate / Admin</th>
                    <th className="pb-3">Role</th>
                    <th className="pb-3">Location</th>
                    <th className="pb-3">Skills Count</th>
                    <th className="pb-3">Readiness</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-850/50">
                      <td className="py-3">
                        <div className="font-semibold text-white">{u.name}</div>
                        <div className="text-[11px] text-slate-400">{u.email}</div>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          u.role === 'admin'
                            ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                            : 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 text-slate-300">
                        {u.profile?.location || 'India'}
                      </td>
                      <td className="py-3 text-slate-300">
                        {u.profile?.skills?.length || 0} Skills
                      </td>
                      <td className="py-3">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-slate-200">{u.profile?.profileCompletion || 20}%</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          u.isActive
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        }`}>
                          {u.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-2">
                        <button
                          onClick={() => setSelectedUserDetail(u)}
                          className="px-2.5 py-1 rounded-lg text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors font-medium text-[11px]"
                        >
                          View Profile
                        </button>
                        <button
                          onClick={() => setTargetUser(u)}
                          className={`px-2.5 py-1 rounded-lg font-medium text-[11px] transition-colors ${
                            u.isActive
                              ? 'text-rose-400 bg-rose-500/10 hover:bg-rose-500/20'
                              : 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20'
                          }`}
                        >
                          {u.isActive ? 'Disable' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
                  <span>Page {page} of {totalPages}</span>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                      className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950 disabled:opacity-40"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                      className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950 disabled:opacity-40"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* User Profile Detail Modal */}
          {selectedUserDetail && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
              <div className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-slate-100 shadow-2xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h3 className="font-bold text-base text-white">
                    Candidate Profile Inspection
                  </h3>
                  <button onClick={() => setSelectedUserDetail(null)} className="p-1 text-slate-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <div>
                      <span className="text-slate-400 block">Name:</span>
                      <span className="font-bold text-white">{selectedUserDetail.name}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Email:</span>
                      <span className="font-bold text-white">{selectedUserDetail.email}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Degree:</span>
                      <span className="text-slate-200">{selectedUserDetail.profile?.degree || 'MCA'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Experience Level:</span>
                      <span className="text-slate-200">{selectedUserDetail.profile?.experienceLevel || 'Fresher'}</span>
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-300 block mb-1">Target Role:</span>
                    <p className="text-indigo-400 font-semibold">{selectedUserDetail.profile?.targetRole || 'Not specified'}</p>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-300 block mb-1.5">Registered Skills:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(selectedUserDetail.profile?.skills || []).map((s, i) => (
                        <span key={i} className="px-2 py-0.5 rounded text-[11px] bg-slate-800 text-slate-200 border border-slate-700">
                          {typeof s === 'string' ? s : s.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {selectedUserDetail.profile?.bio && (
                    <div>
                      <span className="font-semibold text-slate-300 block mb-1">Bio / Summary:</span>
                      <p className="text-slate-400 italic bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                        "{selectedUserDetail.profile.bio}"
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-3 border-t border-slate-800">
                  <button
                    onClick={() => setSelectedUserDetail(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-white"
                  >
                    Close Inspection
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Toggle status confirmation */}
          <ConfirmModal
            isOpen={!!targetUser}
            title={`${targetUser?.isActive ? 'Disable' : 'Activate'} User Account`}
            message={`Are you sure you want to ${targetUser?.isActive ? 'disable' : 'activate'} the account for ${targetUser?.name}?`}
            confirmText={targetUser?.isActive ? 'Disable Account' : 'Activate Account'}
            isDanger={targetUser?.isActive}
            onConfirm={handleToggleStatus}
            onCancel={() => setTargetUser(null)}
          />
        </main>
      </div>

      <Footer />
    </div>
  );
}

