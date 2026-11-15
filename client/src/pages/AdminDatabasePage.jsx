import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import AdminSidebar from '../components/layout/AdminSidebar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { adminAPI } from '../services/api';
import {
  Database,
  Server,
  Layers,
  FileCode,
  Search,
  RefreshCw,
  Copy,
  Check,
  ChevronRight,
  HardDrive,
  Eye,
  X,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDatabasePage() {
  const [dbInfo, setDbInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedCol, setSelectedCol] = useState('jobs');
  const [docs, setDocs] = useState([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [totalDocs, setTotalDocs] = useState(0);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('json'); // 'table' or 'json'

  const [activeModalDoc, setActiveModalDoc] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    fetchDbOverview();
  }, []);

  useEffect(() => {
    if (selectedCol) {
      fetchCollectionDocs(selectedCol);
    }
  }, [selectedCol, search]);

  const fetchDbOverview = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminAPI.getDatabaseOverview();
      setDbInfo(res.database);
      if (res.database?.collections?.length > 0) {
        // default to jobs or first collection
        const hasJobs = res.database.collections.some((c) => c.name === 'jobs');
        setSelectedCol(hasJobs ? 'jobs' : res.database.collections[0].name);
      }
    } catch (err) {
      setError(err.message || 'Failed to load MongoDB overview');
    } finally {
      setLoading(false);
    }
  };

  const fetchCollectionDocs = async (colName) => {
    try {
      setDocsLoading(true);
      const res = await adminAPI.getCollectionDocuments(colName, {
        limit: 50,
        page: 1,
        search,
      });
      setDocs(res.documents || []);
      setTotalDocs(res.total || 0);
    } catch (err) {
      toast.error('Failed to load collection documents');
    } finally {
      setDocsLoading(false);
    }
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(typeof text === 'string' ? text : JSON.stringify(text, null, 2));
    setCopiedId(id);
    toast.success('Copied JSON to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        <AdminSidebar />

        <main className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
          {/* Header Title & Actions */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                    MongoDB Explorer & Visual Inspector
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Live WiredTiger Engine
                    </span>
                  </h1>
                  <p className="text-sm text-slate-400">
                    Real-time inspection of active MongoDB collections, indexes, and BSON documents.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={fetchDbOverview}
                className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Overview</span>
              </button>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner message="Querying active MongoDB database engine..." />
          ) : error ? (
            <ErrorMessage message={error} retry={fetchDbOverview} />
          ) : (
            <>
              {/* Cluster Status KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs uppercase tracking-wider font-semibold">Connection Host</span>
                    <Server className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-lg font-bold text-white font-mono truncate">
                    {dbInfo?.host || '127.0.0.1'}:{dbInfo?.port || 27017}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {dbInfo?.isAtlas ? 'MongoDB Atlas Cloud' : 'Native Standalone Daemon'}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs uppercase tracking-wider font-semibold">Active Database</span>
                    <Database className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="text-lg font-bold text-white font-mono">
                    {dbInfo?.name || 'jobmatch_ai'}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">ReadyState: 1 (Connected)</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs uppercase tracking-wider font-semibold">Storage Engine</span>
                    <HardDrive className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="text-lg font-bold text-white">{dbInfo?.storageEngine || 'WiredTiger'}</div>
                  <div className="text-xs text-slate-500 mt-1">Persistent Disk (`server/data/db`)</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs uppercase tracking-wider font-semibold">Total Collections</span>
                    <Layers className="w-4 h-4 text-violet-400" />
                  </div>
                  <div className="text-lg font-bold text-white">
                    {dbInfo?.collections?.length || 0} Collections
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {dbInfo?.collections?.reduce((acc, c) => acc + c.count, 0) || 0} Total Documents
                  </div>
                </div>
              </div>

              {/* Collections & Document Inspector */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Collections Sidebar List */}
                <div className="lg:col-span-3 space-y-2">
                  <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-800/60 mb-2">
                    <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                      Collections in Database
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {dbInfo?.collections?.map((col) => {
                      const isSelected = selectedCol === col.name;
                      return (
                        <button
                          key={col.name}
                          onClick={() => setSelectedCol(col.name)}
                          className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
                            isSelected
                              ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 shadow-sm'
                              : 'bg-slate-900/50 border border-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5">
                            <Layers className={`w-4 h-4 ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`} />
                            <span className="font-mono text-xs">{col.name}</span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                              isSelected
                                ? 'bg-emerald-500/30 text-emerald-200'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {col.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Compass Quick Connect Info */}
                  <div className="mt-6 p-4 rounded-2xl bg-gradient-to-br from-indigo-950/30 to-slate-900 border border-indigo-500/20 text-xs space-y-2 text-slate-300">
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-brand-accent" />
                      MongoDB Compass URI
                    </div>
                    <p className="text-slate-400 leading-relaxed text-[11px]">
                      Paste this into MongoDB Compass or VS Code MongoDB extension:
                    </p>
                    <div className="p-2 rounded bg-slate-950 border border-slate-800 font-mono text-[10px] text-emerald-400 break-all select-all">
                      mongodb://127.0.0.1:27017/jobmatch_ai
                    </div>
                  </div>
                </div>

                {/* Right: Document Explorer Panel */}
                <div className="lg:col-span-9 space-y-4">
                  {/* Explorer Header */}
                  <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                        Viewing:
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono text-xs font-semibold">
                        {selectedCol}
                      </span>
                      <span className="text-xs text-slate-400">({totalDocs} records found)</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <div className="relative w-48 sm:w-64">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Search ObjectId / text..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div className="flex rounded-xl bg-slate-950 border border-slate-800 p-0.5">
                        <button
                          onClick={() => setViewMode('json')}
                          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                            viewMode === 'json'
                              ? 'bg-emerald-500 text-slate-950 font-bold'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          JSON Code
                        </button>
                        <button
                          onClick={() => setViewMode('table')}
                          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                            viewMode === 'table'
                              ? 'bg-emerald-500 text-slate-950 font-bold'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Cards
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Documents List */}
                  {docsLoading ? (
                    <LoadingSpinner message={`Loading documents from '${selectedCol}'...`} />
                  ) : docs.length === 0 ? (
                    <div className="p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-400">
                      <FileCode className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                      <p className="text-sm">No documents found in collection "{selectedCol}"</p>
                    </div>
                  ) : viewMode === 'json' ? (
                    <div className="space-y-3">
                      {docs.map((doc, idx) => (
                        <div
                          key={doc._id || idx}
                          className="rounded-2xl bg-slate-900/70 border border-slate-800/80 overflow-hidden shadow-lg transition-all hover:border-slate-700"
                        >
                          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/80 border-b border-slate-800/80 text-xs">
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-emerald-400 font-semibold">
                                _id: {String(doc._id)}
                              </span>
                              {doc.name && <span className="text-slate-300 font-medium">— {doc.name}</span>}
                              {doc.title && <span className="text-slate-300 font-medium">— {doc.title} ({doc.company})</span>}
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => copyToClipboard(doc, String(doc._id))}
                                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                                title="Copy JSON"
                              >
                                {copiedId === String(doc._id) ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                onClick={() => setActiveModalDoc(doc)}
                                className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Expand</span>
                              </button>
                            </div>
                          </div>
                          <div className="p-4 overflow-x-auto max-h-56 font-mono text-[11px] text-slate-300 leading-relaxed bg-slate-950/40">
                            <pre>{JSON.stringify(doc, null, 2)}</pre>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    /* Table/Cards View */
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {docs.map((doc, idx) => (
                        <div
                          key={doc._id || idx}
                          onClick={() => setActiveModalDoc(doc)}
                          className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-emerald-500/40 cursor-pointer transition-all space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono text-[10px] text-emerald-400">
                              {String(doc._id).slice(0, 10)}...
                            </span>
                            <span className="text-[10px] text-slate-500">
                              {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : 'Record'}
                            </span>
                          </div>
                          <h4 className="text-sm font-semibold text-white truncate">
                            {doc.title || doc.name || doc.source || `Document #${idx + 1}`}
                          </h4>
                          {doc.company && <p className="text-xs text-slate-400">{doc.company} • {doc.location}</p>}
                          {doc.email && <p className="text-xs text-slate-400">{doc.email} • Role: {doc.role}</p>}
                          {doc.status && <p className="text-xs text-cyan-400 font-semibold">Status: {doc.status}</p>}
                          <div className="pt-2 flex justify-end">
                            <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-medium">
                              Inspect <ChevronRight className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Modal Document Inspector */}
          {activeModalDoc && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="relative w-full max-w-3xl rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-2xl flex flex-col max-h-[85vh]">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center space-x-2 font-mono text-sm">
                    <Database className="w-4 h-4 text-emerald-400" />
                    <span className="text-white font-bold">Document Inspector:</span>
                    <span className="text-emerald-400">{String(activeModalDoc._id)}</span>
                  </div>
                  <button
                    onClick={() => setActiveModalDoc(null)}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="my-4 flex-1 overflow-y-auto font-mono text-xs bg-slate-950 p-4 rounded-2xl border border-slate-800 text-emerald-300/90 leading-relaxed">
                  <pre>{JSON.stringify(activeModalDoc, null, 2)}</pre>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button
                    onClick={() => copyToClipboard(activeModalDoc, 'modal')}
                    className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Document JSON</span>
                  </button>
                  <button
                    onClick={() => setActiveModalDoc(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

