import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { MapPin, AlertTriangle, Loader2 } from 'lucide-react';

export default function MapView() {
  const { engines, safety, loading } = useData();
  const [show, setShow] = useState<'engines' | 'safety'>('engines');

  const items = show === 'engines'
    ? engines.filter((e) => e.lat != null).map((e) => ({ id: e.id, label: e.name, lat: e.lat, lng: e.lng, sub: e.location, danger: e.status === 'critical' }))
    : safety.filter((s) => s.lat != null).map((s) => ({ id: s.id, label: s.type, lat: s.lat, lng: s.lng, sub: s.location, danger: s.severity === 'critical' || s.severity === 'high' }));

  const lats = items.map((i) => i.lat), lngs = items.map((i) => i.lng);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats), minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  const x = (lng: number) => ((lng - minLng) / (maxLng - minLng || 1)) * 86 + 7;
  const y = (lat: number) => (1 - (lat - minLat) / (maxLat - minLat || 1)) * 80 + 8;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Location Map</h2>
        <div className="flex gap-2">
          <button onClick={() => setShow('engines')} className={`rounded-xl px-3 py-2 text-xs font-semibold ${show === 'engines' ? 'bg-[#1a2332] text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>Engines</button>
          <button onClick={() => setShow('safety')} className={`rounded-xl px-3 py-2 text-xs font-semibold ${show === 'safety' ? 'bg-[#1a2332] text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>Incidents</button>
        </div>
      </div>

      {loading ? <div className="flex h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-[#ff6b35]" /></div> : (
        <>
          <div className="relative h-[400px] overflow-hidden rounded-3xl bg-gradient-to-br from-slate-200 to-slate-300 ring-1 ring-slate-200">
            <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'linear-gradient(#94a3b8 1px,transparent 1px),linear-gradient(90deg,#94a3b8 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
            {items.map((i) => (
              <div key={i.id} className="group absolute -translate-x-1/2 -translate-y-full" style={{ left: `${x(i.lng)}%`, top: `${y(i.lat)}%` }}>
                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-white shadow-lg ${i.danger ? 'bg-red-500 animate-pulse' : 'bg-[#ff6b35]'}`}>
                  {show === 'engines' ? <MapPin className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                </div>
                <div className="absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#1a2332] px-2 py-1 text-[11px] font-semibold text-white group-hover:block">
                  {i.label}<span className="block text-slate-300">{i.sub}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((i) => (
              <div key={i.id} className="rounded-2xl bg-white p-3 ring-1 ring-slate-200">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${i.danger ? 'bg-red-500' : 'bg-[#ff6b35]'}`} />
                  <p className="truncate text-sm font-semibold text-slate-900">{i.label}</p>
                </div>
                <p className="mt-1 text-xs text-slate-500">{i.lat?.toFixed(4)}, {i.lng?.toFixed(4)}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
