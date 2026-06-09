import React, { useState } from 'react';
import DashboardView from '@/components/views/DashboardView';
import EnginesView from '@/components/views/EnginesView';
import MaintenanceView from '@/components/views/MaintenanceView';
import PerformanceView from '@/components/views/PerformanceView';
import SafetyView from '@/components/views/SafetyView';
import MapView from '@/components/views/MapView';
import AssistantView from '@/components/views/AssistantView';
import AuthModal from '@/components/AuthModal';
import { DataProvider } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { HERO } from '@/data/seed';
import { LayoutDashboard, Cog, Wrench, Gauge, ShieldAlert, Map as MapIcon, Sparkles, LogOut, User, Loader2, ShieldCheck, BarChart3, MapPin } from 'lucide-react';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'engines', label: 'Engines', icon: Cog },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  { id: 'performance', label: 'Performance', icon: Gauge },
  { id: 'safety', label: 'Safety', icon: ShieldAlert },
  { id: 'map', label: 'Map', icon: MapIcon },
  { id: 'assistant', label: 'Assistant', icon: Sparkles },
];

function Landing({ onSignIn }: { onSignIn: () => void }) {
  const features = [
    { icon: Wrench, t: 'Maintenance Logs', d: 'Track every service per engine with parts, notes and status.' },
    { icon: BarChart3, t: 'Performance Metrics', d: 'Visualize RPM, fuel, temperature and pressure trends.' },
    { icon: ShieldCheck, t: 'Safety Reporting', d: 'Log incidents with AI-generated narratives and resolution tracking.' },
    { icon: MapPin, t: 'GPS Locations', d: 'Map engines and incidents with live location pins.' },
  ];
  return (
    <div className="min-h-screen bg-slate-100">
      <div className="relative overflow-hidden">
        <img src={HERO} alt="EngineLog" className="h-[420px] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a2332]/95 via-[#1a2332]/80 to-[#1a2332]/40" />
        <div className="absolute inset-0 mx-auto flex max-w-5xl flex-col justify-center px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10"><Cog className="h-6 w-6 text-[#ff6b35]" /></div>
            <span className="text-lg font-extrabold text-white">EngineLog</span>
          </div>
          <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-tight text-white sm:text-5xl">Engine maintenance, performance & safety — in one place.</h1>
          <p className="mt-4 max-w-lg text-slate-200">Cloud-synced logging for technicians and managers, with AI-assisted reports and GPS tracking. Data persists and syncs across your whole team.</p>
          <button onClick={onSignIn} className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-[#ff6b35] px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#e85d2a]">
            <User className="h-4 w-4" /> Sign in to get started
          </button>
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.t} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200 shadow-sm">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#1a2332] text-[#ff6b35]"><f.icon className="h-5 w-5" /></div>
              <h3 className="text-sm font-bold text-slate-900">{f.t}</h3>
              <p className="mt-1 text-xs text-slate-500">{f.d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const { user, profile, loading, signOut } = useAuth();
  const [tab, setTab] = useState('dashboard');
  const [authOpen, setAuthOpen] = useState(false);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-100"><Loader2 className="h-8 w-8 animate-spin text-[#ff6b35]" /></div>;
  }

  if (!user) {
    return (
      <>
        <Landing onSignIn={() => setAuthOpen(true)} />
        {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
      </>
    );
  }

  const name = profile?.name || user.email?.split('@')[0] || 'User';
  const role = profile?.role || 'technician';

  const render = () => {
    switch (tab) {
      case 'engines': return <EnginesView />;
      case 'maintenance': return <MaintenanceView />;
      case 'performance': return <PerformanceView />;
      case 'safety': return <SafetyView />;
      case 'map': return <MapView />;
      case 'assistant': return <AssistantView />;
      default: return <DashboardView go={setTab} />;
    }
  };

  return (
    <DataProvider>
      <div className="min-h-screen bg-slate-100 text-slate-900">
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1a2332]"><Cog className="h-5 w-5 text-[#ff6b35]" /></div>
            <div><p className="text-base font-extrabold leading-none text-[#1a2332]">EngineLog</p><p className="text-[10px] font-medium text-slate-400">Maintenance · Safety · AI</p></div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block"><p className="text-sm font-semibold leading-none">{name}</p><p className="text-[11px] capitalize text-slate-400">{role}</p></div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff6b35] text-sm font-bold text-white">{name[0]?.toUpperCase()}</div>
            <button onClick={signOut} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><LogOut className="h-4 w-4" /></button>
          </div>
        </header>

        <div className="mx-auto flex max-w-7xl">
          <aside className="sticky top-[57px] hidden h-[calc(100vh-57px)] w-56 flex-shrink-0 border-r border-slate-200 bg-white p-3 lg:block">
            <nav className="space-y-1">
              {TABS.map((t) => (
                <button key={t.id} onClick={() => setTab(t.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${tab === t.id ? 'bg-[#1a2332] text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
                  <t.icon className="h-5 w-5" /> {t.label}
                </button>
              ))}
            </nav>
            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500">
              Signed in as <span className="font-semibold capitalize text-slate-700">{role}</span>. {role === 'technician' ? 'You can log entries.' : 'You can manage all records.'}
            </div>
          </aside>

          <main className="min-h-[calc(100vh-57px)] flex-1 p-4 pb-24 lg:p-6 lg:pb-6">{render()}</main>
        </div>

        <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-slate-200 bg-white/95 px-1 py-1.5 backdrop-blur lg:hidden">
          {TABS.slice(0, 5).concat(TABS[6]).map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 ${tab === t.id ? 'text-[#ff6b35]' : 'text-slate-400'}`}>
              <t.icon className="h-5 w-5" /><span className="text-[9px] font-semibold">{t.label}</span>
            </button>
          ))}
        </nav>

        {tab !== 'assistant' && (
          <button onClick={() => setTab('assistant')} className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-xl lg:bottom-6 lg:right-6">
            <Sparkles className="h-6 w-6" />
          </button>
        )}
      </div>
    </DataProvider>
  );
}
