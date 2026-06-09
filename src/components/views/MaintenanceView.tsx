import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import StatusBadge from '@/components/ui/StatusBadge';
import { Plus, X, Check, FileDown, Loader2 } from 'lucide-react';

export default function MaintenanceView() {
  const { engines, maintenance, addMaintenance, toggleMaintenance, loading } = useData();
  const { profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ engineId: '', performed: '', parts: '', notes: '', technician: profile?.name || '', status: 'pending' as 'pending' | 'completed' });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const engineId = form.engineId || engines[0]?.id;
    if (!form.performed.trim() || !engineId) return;
    setSaving(true);
    await addMaintenance({ ...form, engineId });
    setSaving(false);
    setOpen(false);
    setForm({ engineId: '', performed: '', parts: '', notes: '', technician: profile?.name || '', status: 'pending' });
  };

  const exportCsv = () => {
    const rows = [['ID', 'Engine', 'Date', 'Performed', 'Parts', 'Technician', 'Status'], ...maintenance.map((l) => [l.id, l.engineId, l.date, l.performed, l.parts, l.technician, l.status])];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'maintenance.csv';
    a.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Maintenance Log</h2>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200"><FileDown className="h-4 w-4" /> CSV</button>
          <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff6b35] px-3 py-2 text-xs font-semibold text-white shadow"><Plus className="h-4 w-4" /> New Entry</button>
        </div>
      </div>

      {loading ? <div className="flex h-48 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-[#ff6b35]" /></div> : (
        <div className="space-y-3">
          {maintenance.length === 0 && <p className="rounded-2xl bg-white p-6 text-center text-sm text-slate-400 ring-1 ring-slate-200">No maintenance entries yet. Tap “New Entry” to log one.</p>}
          {maintenance.map((l) => {
            const eng = engines.find((e) => e.id === l.engineId);
            return (
              <div key={l.id} className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{l.performed}</p>
                    <p className="text-xs text-slate-500">{eng?.name || l.engineId} · {l.date} · {l.technician || '—'}</p>
                  </div>
                  <StatusBadge status={l.status} />
                </div>
                {l.parts && <p className="mt-2 text-xs text-slate-600"><span className="font-semibold">Parts:</span> {l.parts}</p>}
                {l.notes && <p className="mt-1 text-xs text-slate-600">{l.notes}</p>}
                <button onClick={() => toggleMaintenance(l.id, l.status === 'completed' ? 'pending' : 'completed')} className="mt-3 inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                  <Check className="h-3.5 w-3.5" /> Mark {l.status === 'completed' ? 'Pending' : 'Completed'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={() => setOpen(false)}>
          <form onSubmit={submit} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-bold">New Maintenance</h3><button type="button" onClick={() => setOpen(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Engine</label>
            <select value={form.engineId || engines[0]?.id} onChange={(e) => setForm({ ...form, engineId: e.target.value })} className="mb-3 w-full rounded-xl bg-slate-50 p-2.5 text-sm ring-1 ring-slate-200">
              {engines.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.id})</option>)}
            </select>
            {[['performed', 'Maintenance performed *'], ['parts', 'Parts used'], ['technician', 'Technician']].map(([k, label]) => (
              <div key={k} className="mb-3">
                <label className="mb-1 block text-xs font-semibold text-slate-600">{label}</label>
                <input value={(form as any)[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="w-full rounded-xl bg-slate-50 p-2.5 text-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-[#ff6b35]" />
              </div>
            ))}
            <label className="mb-1 block text-xs font-semibold text-slate-600">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="mb-3 w-full rounded-xl bg-slate-50 p-2.5 text-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-[#ff6b35]" />
            <label className="mb-1 block text-xs font-semibold text-slate-600">Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })} className="mb-4 w-full rounded-xl bg-slate-50 p-2.5 text-sm ring-1 ring-slate-200">
              <option value="pending">Pending</option><option value="completed">Completed</option>
            </select>
            <button type="submit" disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff6b35] py-3 text-sm font-bold text-white shadow disabled:opacity-60">{saving && <Loader2 className="h-4 w-4 animate-spin" />}Save Entry</button>
          </form>
        </div>
      )}
    </div>
  );
}
