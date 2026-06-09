import React, { useState } from 'react';
import { Severity } from '@/data/seed';
import { useData } from '@/contexts/DataContext';
import StatusBadge from '@/components/ui/StatusBadge';
import { supabase } from '@/lib/supabase';
import { Plus, X, Sparkles, MapPin, Loader2 } from 'lucide-react';

export default function SafetyView() {
  const { safety, addSafety, updateSafetyStatus, loading } = useData();
  const [open, setOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ employee: '', role: 'Technician', type: '', severity: 'low' as Severity, location: '', description: '' });

  const generateNarrative = async () => {
    if (!form.type && !form.description) return;
    setAiLoading(true);
    try {
      const prompt = `Incident bullet points:\n- Type: ${form.type}\n- Severity: ${form.severity}\n- Location: ${form.location}\n- Notes: ${form.description}`;
      const { data } = await supabase.functions.invoke('engine-assistant', { body: { mode: 'safety', messages: [{ role: 'user', content: prompt }] } });
      if (data?.reply) setForm((f) => ({ ...f, description: data.reply }));
    } catch { /* ignore */ }
    setAiLoading(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.type.trim() || !form.employee.trim()) return;
    setSaving(true);
    await addSafety(form);
    setSaving(false);
    setOpen(false);
    setForm({ employee: '', role: 'Technician', type: '', severity: 'low', location: '', description: '' });
  };

  const advance = (id: string, status: string) => {
    const next = status === 'open' ? 'investigating' : status === 'investigating' ? 'resolved' : 'open';
    updateSafetyStatus(id, next as any);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Safety Reports</h2>
        <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff6b35] px-3 py-2 text-xs font-semibold text-white shadow"><Plus className="h-4 w-4" /> Report Incident</button>
      </div>

      {loading ? <div className="flex h-48 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-[#ff6b35]" /></div> : (
        <div className="space-y-3">
          {safety.length === 0 && <p className="rounded-2xl bg-white p-6 text-center text-sm text-slate-400 ring-1 ring-slate-200">No safety reports yet.</p>}
          {safety.map((r) => (
            <div key={r.id} className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-900">{r.type}</p>
                  <p className="text-xs text-slate-500">{r.employee} · {r.role} · {r.date}</p>
                </div>
                <StatusBadge status={r.severity} />
              </div>
              <p className="mt-2 whitespace-pre-wrap text-xs text-slate-600">{r.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" /> {r.location}</span>
                <button onClick={() => advance(r.id, r.status)} className="rounded-lg hover:opacity-80"><StatusBadge status={r.status} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={() => setOpen(false)}>
          <form onSubmit={submit} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-bold">Report Incident</h3><button type="button" onClick={() => setOpen(false)}><X className="h-5 w-5 text-slate-400" /></button></div>
            {[['employee', 'Employee (ID · Name) *'], ['type', 'Incident type *'], ['location', 'Location']].map(([k, label]) => (
              <div key={k} className="mb-3">
                <label className="mb-1 block text-xs font-semibold text-slate-600">{label}</label>
                <input value={(form as any)[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="w-full rounded-xl bg-slate-50 p-2.5 text-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-[#ff6b35]" />
              </div>
            ))}
            <div className="mb-3 grid grid-cols-2 gap-3">
              <div><label className="mb-1 block text-xs font-semibold text-slate-600">Role</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-xl bg-slate-50 p-2.5 text-sm ring-1 ring-slate-200">{['Technician', 'Operator', 'Manager', 'Contractor'].map((x) => <option key={x}>{x}</option>)}</select>
              </div>
              <div><label className="mb-1 block text-xs font-semibold text-slate-600">Severity</label>
                <select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value as Severity })} className="w-full rounded-xl bg-slate-50 p-2.5 text-sm ring-1 ring-slate-200">{['low', 'medium', 'high', 'critical'].map((x) => <option key={x} className="capitalize">{x}</option>)}</select>
              </div>
            </div>
            <div className="mb-3">
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-600">Description</label>
                <button type="button" onClick={generateNarrative} disabled={aiLoading} className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-600">
                  {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />} AI Narrative
                </button>
              </div>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} placeholder="Enter brief notes, then tap AI Narrative..." className="w-full rounded-xl bg-slate-50 p-2.5 text-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-[#ff6b35]" />
            </div>
            <button type="submit" disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff6b35] py-3 text-sm font-bold text-white shadow disabled:opacity-60">{saving && <Loader2 className="h-4 w-4 animate-spin" />}Submit Report</button>
          </form>
        </div>
      )}
    </div>
  );
}
