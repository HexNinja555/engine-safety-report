import React, { useState } from 'react';
import { Engine } from '@/data/seed';
import { useData } from '@/contexts/DataContext';
import StatusBadge from '@/components/ui/StatusBadge';
import { Search, MapPin, Clock, X, Wrench, Loader2 } from 'lucide-react';

function HealthRing({ value }: { value: number }) {
  const color = value > 80 ? 'text-emerald-500' : value > 55 ? 'text-amber-500' : 'text-red-500';
  return (
    <div className="relative h-12 w-12">
      <svg viewBox="0 0 36 36" className="h-12 w-12 -rotate-90">
        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#eef2f6" strokeWidth="3.5" />
        <circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor" className={color} strokeWidth="3.5" strokeDasharray={`${value} 100`} strokeLinecap="round" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-700">{value}</span>
    </div>
  );
}

export default function EnginesView() {
  const { engines, maintenance, loading } = useData();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [sel, setSel] = useState<Engine | null>(null);

  const list = engines.filter((e) =>
    (filter === 'all' || e.status === filter) &&
    (e.name.toLowerCase().includes(q.toLowerCase()) || e.id.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">Engines</h2>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search engines..." className="w-full rounded-xl border-0 bg-white py-2.5 pl-9 pr-3 text-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-[#ff6b35]" />
        </div>
        <div className="flex gap-2">
          {['all', 'active', 'maintenance', 'critical'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-xl px-3 py-2 text-xs font-semibold capitalize ${filter === f ? 'bg-[#1a2332] text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{f}</button>
          ))}
        </div>
      </div>

      {loading ? <div className="flex h-48 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-[#ff6b35]" /></div> : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((e) => (
            <button key={e.id} onClick={() => setSel(e)} className="overflow-hidden rounded-2xl bg-white text-left ring-1 ring-slate-200 shadow-sm transition hover:shadow-md hover:ring-[#ff6b35]/40">
              <img src={e.image} alt={e.name} className="h-32 w-full object-cover" />
              <div className="p-3.5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{e.name}</p>
                    <p className="text-xs text-slate-500">{e.id} · {e.type}</p>
                  </div>
                  <HealthRing value={e.health} />
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <StatusBadge status={e.status} />
                  <span className="flex items-center gap-1 text-xs text-slate-500"><Clock className="h-3 w-3" />{e.hours}h</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {sel && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onClick={() => setSel(null)}>
          <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white sm:rounded-3xl" onClick={(ev) => ev.stopPropagation()}>
            <div className="relative">
              <img src={sel.image} alt={sel.name} className="h-44 w-full object-cover" />
              <button onClick={() => setSel(null)} className="absolute right-3 top-3 rounded-full bg-white/90 p-1.5 shadow"><X className="h-4 w-4" /></button>
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">{sel.name}</h3>
                <StatusBadge status={sel.status} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                {[['Engine ID', sel.id], ['Serial', sel.serial], ['Type', sel.type], ['Hours', `${sel.hours}h`], ['Health', `${sel.health}%`], ['Location', sel.location]].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">{k}</p><p className="font-semibold text-slate-900">{v}</p></div>
                ))}
              </div>
              <p className="mt-4 flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" /> {sel.lat?.toFixed(4)}, {sel.lng?.toFixed(4)}</p>
              <h4 className="mt-4 mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-900"><Wrench className="h-4 w-4" /> Maintenance History</h4>
              <div className="space-y-2">
                {maintenance.filter((m) => m.engineId === sel.id).length === 0 && <p className="text-sm text-slate-400">No records yet for this engine.</p>}
                {maintenance.filter((m) => m.engineId === sel.id).map((m) => (
                  <div key={m.id} className="rounded-xl bg-slate-50 p-3">
                    <div className="flex justify-between"><span className="text-sm font-semibold text-slate-900">{m.performed}</span><StatusBadge status={m.status} /></div>
                    <p className="text-xs text-slate-500">{m.date} · {m.technician}</p>
                    <p className="mt-1 text-xs text-slate-600">{m.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
