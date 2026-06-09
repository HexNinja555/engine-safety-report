import React from 'react';
import { HERO } from '@/data/seed';
import { useData } from '@/contexts/DataContext';
import StatusBadge from '@/components/ui/StatusBadge';
import { Activity, AlertTriangle, Wrench, Gauge, Plus, Loader2 } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, CartesianGrid } from 'recharts';

const Stat = ({ icon: Icon, label, value, accent }: any) => (
  <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 shadow-sm">
    <div className={`mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}>
      <Icon className="h-5 w-5" />
    </div>
    <div className="text-2xl font-bold text-slate-900">{value}</div>
    <div className="text-xs font-medium text-slate-500">{label}</div>
  </div>
);

export default function DashboardView({ go }: { go: (t: string) => void }) {
  const { engines, maintenance, performance, safety, loading } = useData();
  const active = engines.filter((e) => e.status === 'active').length;
  const pending = maintenance.filter((m) => m.status === 'pending').length;
  const critical = engines.filter((e) => e.status === 'critical').length;
  const openSafety = safety.filter((s) => s.status !== 'resolved').length;

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-[#ff6b35]" /></div>;

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl">
        <img src={HERO} alt="EngineLog" className="h-44 w-full object-cover sm:h-56" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a2332]/90 via-[#1a2332]/70 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-400">Fleet Overview</p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Good day, Technician</h1>
          <p className="mt-1 max-w-md text-sm text-slate-200">{engines.length} engines monitored · {pending} tasks pending · {openSafety} open safety reports</p>
          <button onClick={() => go('maintenance')} className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-xl bg-[#ff6b35] px-4 py-2 text-sm font-semibold text-white shadow-lg hover:bg-[#e85d2a]">
            <Plus className="h-4 w-4" /> Log Maintenance
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Activity} label="Active Engines" value={active} accent="bg-emerald-100 text-emerald-600" />
        <Stat icon={Wrench} label="Pending Tasks" value={pending} accent="bg-amber-100 text-amber-600" />
        <Stat icon={AlertTriangle} label="Critical Units" value={critical} accent="bg-red-100 text-red-600" />
        <Stat icon={Gauge} label="Open Safety" value={openSafety} accent="bg-blue-100 text-blue-600" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-slate-900">Engine Hours Trend</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={performance}>
              <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff6b35" stopOpacity={0.4} /><stop offset="100%" stopColor="#ff6b35" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#94a3b8" />
              <Tooltip />
              <Area type="monotone" dataKey="hours" stroke="#ff6b35" strokeWidth={2.5} fill="url(#g1)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-slate-900">Fuel Consumption (L/h)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={performance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="fuel" fill="#1a2332" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Recent Safety Alerts</h3>
          <button onClick={() => go('safety')} className="text-xs font-semibold text-[#ff6b35]">View all</button>
        </div>
        <div className="space-y-2">
          {safety.slice(0, 3).map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{s.type} · {s.location}</p>
                <p className="truncate text-xs text-slate-500">{s.employee}</p>
              </div>
              <StatusBadge status={s.severity} />
            </div>
          ))}
          {safety.length === 0 && <p className="text-sm text-slate-400">No safety reports yet.</p>}
        </div>
      </div>
    </div>
  );
}
