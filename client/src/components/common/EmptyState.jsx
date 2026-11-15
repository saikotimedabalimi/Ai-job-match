import React from 'react';
import { FolderSearch } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function EmptyState({
  icon: Icon = FolderSearch,
  title = 'No items found',
  description = 'Try adjusting your filters or search keywords to find what you are looking for.',
  actionText,
  actionLink,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-slate-700/60 bg-slate-900/30 dark:bg-slate-900/40 my-6">
      <div className="p-4 rounded-2xl bg-indigo-500/10 text-brand-primary mb-4 ring-1 ring-brand-primary/20">
        <Icon className="w-10 h-10" />
      </div>
      <h3 className="text-lg font-semibold text-slate-200 dark:text-slate-100 mb-1">{title}</h3>
      <p className="text-sm text-slate-400 max-w-md mb-6">{description}</p>
      {actionText && (
        actionLink ? (
          <Link
            to={actionLink}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-95 transition-all shadow-glow-primary"
          >
            {actionText}
          </Link>
        ) : (
          <button
            onClick={onAction}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-95 transition-all shadow-glow-primary"
          >
            {actionText}
          </button>
        )
      )}
    </div>
  );
}

