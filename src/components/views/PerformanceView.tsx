import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { FileDown, TrendingUp, Loader2 } from 'lucide-react';

const metrics = [
  { key: 'rpm', label: 'RPM', color: '#ff6b35', unit: '' },
  { key: 'fuel', label: 'Fuel (L/h)', color: '#1a2332', unit: 'L' },
  { key: 'temp', label: 'Temp (°C)', color: '#ef4444', unit: '°C' },
  { key: 'pressure', label: 'Pressure (bar)', color: '#3b82f6', unit: 'bar' },
];

export default function PerformanceView() {
  const { performance, loading } = useData();
  const [active, setActive] = useState('rpm');
  const m = metrics.find((x) => x.key === active)!;
  const avg = performance.length ? (performance.reduce((s, p) => s + ((p as any)[active] || 0), 0) / performance.length).toFixed(1) : '0';
  const latest = performance.length ? (performance[performance.length - 1] as any) : {};

  const exportCsv = () => {
    const rows = [['Month', 'RPM', 'Fuel', 'Temp', 'Pressure', 'Hours'], ...performance.map((p) => [p.month, p.rpm, p.fuel, p.temp, p.pressure, p.hours])];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'performance.csv';
    a.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Performance</h2>
        <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-200"><FileDown className="h-4 w-4" /> Export CSV</button>
      </div>

      {loading ? <div className="flex h-48 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-[#ff6b35]" /></div> : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {metrics.map((x) => (
              <button key={x.key} onClick={() => setActive(x.key)} className={`rounded-2xl p-4 text-left ring-1 transition ${active === x.key ? 'bg-white ring-[#ff6b35] shadow' : 'bg-white ring-slate-200'}`}>
                <p className="text-xs font-medium text-slate-500">{x.label}</p>
                <p className="mt-1 text-xl font-bold" style={{ color: x.color }}>{latest[x.key] ?? '—'}{x.unit}</p>
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">{m.label} — Trend</h3>
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600"><TrendingUp className="h-4 w-4" /> Avg {avg}{m.unit}</span>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={performance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey={active} name={m.label} stroke={m.color} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
