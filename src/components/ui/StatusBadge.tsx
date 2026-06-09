import React from 'react';

const map: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  maintenance: 'bg-amber-100 text-amber-700 ring-amber-200',
  critical: 'bg-red-100 text-red-700 ring-red-200',
  completed: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  pending: 'bg-amber-100 text-amber-700 ring-amber-200',
  resolved: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  investigating: 'bg-blue-100 text-blue-700 ring-blue-200',
  open: 'bg-red-100 text-red-700 ring-red-200',
  low: 'bg-slate-100 text-slate-700 ring-slate-200',
  medium: 'bg-amber-100 text-amber-700 ring-amber-200',
  high: 'bg-orange-100 text-orange-700 ring-orange-200',
};

export default function StatusBadge({ status }: { status: string }) {
  const cls = map[status] || 'bg-slate-100 text-slate-700 ring-slate-200';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ${cls}`}>
      {status}
    </span>
  );
}
