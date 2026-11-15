import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import ApplicationStatusBoard from '../components/applications/ApplicationStatusBoard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import ConfirmModal from '../components/common/ConfirmModal';
import { applicationsAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  Kanban,
  List,
  Search,
  Filter,
  Plus,
  Building2,
  Calendar,
  Sparkles,
  Edit3,
  Trash2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ApplicationsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applications, setApplications] = useState([]);
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'list'
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Edit notes modal state
  const [editingApp, setEditingApp] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState('Applied');

  // Delete modal state
  const [deleteId, setDeleteId] = useState(null);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await applicationsAPI.getAll({
        status: statusFilter,
        search,
      });
      setApplications(res.applications || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch application records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter, search]);

  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      await applicationsAPI.update(appId, { status: newStatus });
      toast.success(`Application updated to ${newStatus}`);
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: newStatus } : a))
      );
    } catch (err) {
      toast.error('Failed to update application status.');
    }
  };

  const handleOpenEditNotes = (app) => {
    setEditingApp(app);
    setNotesDraft(app.notes || '');
    setStatusDraft(app.status || 'Applied');
  };

  const handleSaveNotes = async () => {
    if (!editingApp) return;
    try {
      await applicationsAPI.update(editingApp._id, {
        notes: notesDraft,
        status: statusDraft,
      });
      toast.success('Notes saved successfully.');
      setEditingApp(null);
      fetchApplications();
    } catch (err) {
      toast.error('Failed to update notes.');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await applicationsAPI.delete(deleteId);
      toast.success('Application record removed.');
      setDeleteId(null);
      setApplications((prev) => prev.filter((a) => a._id !== deleteId));
    } catch (err) {
      toast.error('Failed to delete application.');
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
                Workflow Orchestration
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5 flex items-center space-x-2">
                <Kanban className="w-7 h-7 text-brand-primary" />
                <span>Application Tracker</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Monitor your recruitment pipeline across Saved, Applied, Assessment, Interview, Offer, and Rejected stages.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
                <button
                  onClick={() => setViewMode('kanban')}
                  className={`p-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 ${
                    viewMode === 'kanban'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Kanban Board View"
                >
                  <Kanban className="w-4 h-4" />
                  <span className="hidden sm:inline">Board</span>
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 ${
                    viewMode === 'list'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="List View"
                >
                  <List className="w-4 h-4" />
                  <span className="hidden sm:inline">List</span>
                </button>
              </div>

              <Link
                to="/jobs"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-95 shadow-glow-primary flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Explore & Apply</span>
              </Link>
            </div>
          </div>

          {/* Search & Status Filters */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="w-full sm:w-80 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search by company or role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <span className="text-slate-400 font-medium">Filter Stage:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-brand-primary"
              >
                <option value="All">All Stages</option>
                <option value="Saved">Saved</option>
                <option value="Applied">Applied</option>
                <option value="Assessment">Assessment</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {error && <ErrorMessage message={error} onRetry={fetchApplications} />}

          {loading ? (
            <LoadingSpinner size="lg" text="Syncing pipeline stages..." />
          ) : viewMode === 'kanban' ? (
            <ApplicationStatusBoard
              applications={applications}
              onUpdateStatus={handleUpdateStatus}
              onEditNotes={handleOpenEditNotes}
              onDeleteApplication={(id) => setDeleteId(id)}
            />
          ) : (
            /* List View */
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-soft-card overflow-x-auto">
              {applications.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No application records found. Apply to jobs to populate your tracker.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="pb-3">Job Opportunity</th>
                      <th className="pb-3">Company</th>
                      <th className="pb-3">Stage Status</th>
                      <th className="pb-3">Applied Date</th>
                      <th className="pb-3">Match Score</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {applications.map((app) => (
                      <tr key={app._id} className="hover:bg-slate-850/50">
                        <td className="py-3 font-semibold text-white">
                          <Link to={app.job?._id ? `/jobs/${app.job._id}` : '#'} className="hover:text-brand-accent">
                            {app.job?.title || 'Job Opening'}
                          </Link>
                        </td>
                        <td className="py-3 text-slate-300">{app.job?.company}</td>
                        <td className="py-3">
                          <select
                            value={app.status}
                            onChange={(e) => handleUpdateStatus(app._id, e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200"
                          >
                            {['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 text-slate-400">
                          {new Date(app.appliedDate).toLocaleDateString()}
                        </td>
                        <td className="py-3">
                          {app.matchScoreAtApplication > 0 ? (
                            <span className="font-bold text-indigo-400">{app.matchScoreAtApplication}%</span>
                          ) : '-'}
                        </td>
                        <td className="py-3 text-right space-x-2">
                          <button
                            onClick={() => handleOpenEditNotes(app)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                            title="Edit Notes"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteId(app._id)}
                            className="p-1.5 rounded-lg text-rose-400 hover:bg-slate-800"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Edit Notes Modal */}
          {editingApp && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
              <div className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-slate-100 shadow-2xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h3 className="font-bold text-base text-white">
                    Edit Application Tracking
                  </h3>
                  <button onClick={() => setEditingApp(null)} className="p-1 text-slate-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-0.5">Job:</span>
                    <span className="font-semibold text-white">{editingApp.job?.title} at {editingApp.job?.company}</span>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Status Stage</label>
                    <select
                      value={statusDraft}
                      onChange={(e) => setStatusDraft(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
                    >
                      {['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Candidate Notes (Interviews, salary expectations, interview feedback)
                    </label>
                    <textarea
                      rows="4"
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Add personal notes, follow-up dates, or interview discussion items..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
                  <button
                    onClick={() => setEditingApp(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveNotes}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-glow-primary"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          <ConfirmModal
            isOpen={!!deleteId}
            title="Delete Application Track"
            message="Are you sure you want to delete this job application record? It will be removed from your Kanban pipeline."
            confirmText="Delete Application"
            isDanger={true}
            onConfirm={handleDelete}
            onCancel={() => setDeleteId(null)}
          />
        </main>
      </div>

      <Footer />
    </div>
  );
}

