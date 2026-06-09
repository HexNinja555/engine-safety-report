import React, { useState } from 'react';
import { X, Apple, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function AuthModal({ onClose }: { onClose: () => void }) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'technician' });
  const [sms, setSms] = useState(true);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (!form.email.trim() || !form.password.trim()) { setErr('Email and password required.'); return; }
    setLoading(true);
    let error: string | null = null;
    if (mode === 'signup') {
      error = await signUp(form.email, form.password, form.name || form.email.split('@')[0], form.role);
      if (!error) {
        try {
          await fetch('https://famous.ai/api/crm/6a287564724f140982434c91/subscribe', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: form.email, name: form.name || undefined, phone: form.phone || undefined,
              sms_opt_in: sms === true, source: 'signup', tags: ['enginelog', form.role],
            }),
          });
        } catch { /* ignore */ }
      }
    } else {
      error = await signIn(form.email, form.password);
    }
    setLoading(false);
    if (error) setErr(error); else onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-3xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">{mode === 'login' ? 'Welcome back' : 'Create account'}</h3>
          <button onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button>
        </div>
        {err && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{err}</p>}
        <form onSubmit={submit} className="space-y-3">
          {mode === 'signup' && <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" className="w-full rounded-xl bg-slate-50 p-3 text-sm ring-1 ring-slate-200" />}
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" placeholder="Email" className="w-full rounded-xl bg-slate-50 p-3 text-sm ring-1 ring-slate-200" />
          <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" placeholder="Password" className="w-full rounded-xl bg-slate-50 p-3 text-sm ring-1 ring-slate-200" />
          {mode === 'signup' && (
            <>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} type="tel" placeholder="Phone number (optional)" className="w-full rounded-xl bg-slate-50 p-3 text-sm ring-1 ring-slate-200" />
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-xl bg-slate-50 p-3 text-sm ring-1 ring-slate-200">
                <option value="technician">Technician</option><option value="manager">Manager</option><option value="admin">Admin</option>
              </select>
              <label className="flex items-start gap-2 text-[11px] text-slate-500">
                <input type="checkbox" checked={sms} onChange={(e) => setSms(e.target.checked)} className="mt-0.5 accent-[#ff6b35]" />
                <span>Text me updates. Msg &amp; data rates may apply. Reply STOP to unsubscribe.</span>
              </label>
            </>
          )}
          <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff6b35] py-3 text-sm font-bold text-white shadow disabled:opacity-60">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}{mode === 'login' ? 'Log In' : 'Sign Up'}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-slate-500">
          {mode === 'login' ? "No account? " : 'Have an account? '}
          <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErr(''); }} className="font-semibold text-[#ff6b35]">{mode === 'login' ? 'Sign up' : 'Log in'}</button>
        </p>
      </div>
    </div>
  );
}
