import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0E1525]/60 px-6 py-12 text-center">
    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-[#111827] text-slate-400">
      <Icon className="h-5 w-5" />
    </div>
    <h3 className="text-sm font-medium text-slate-200">{title}</h3>
    <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
