import React, { useState, useRef, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Send, Sparkles, Loader2, Bot, User } from 'lucide-react';

interface Msg { role: 'user' | 'assistant'; content: string; }

const quick = [
  { label: 'Summarize maintenance logs', mode: 'summarize', text: 'Summarize the recent maintenance activity across the fleet and flag any risks.' },
  { label: 'Performance improvements', mode: 'performance', text: 'Suggest performance improvements based on rising temperatures and fuel use.' },
  { label: 'Safety protocol guidance', mode: 'safety', text: 'What mitigation steps reduce burn incidents near hot exhaust manifolds?' },
];

export default function AssistantView() {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'assistant', content: 'Hi! I am your EngineLog AI assistant. Ask me to summarize logs, suggest performance fixes, or draft safety narratives.' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, loading]);

  const send = async (text: string, mode?: string) => {
    if (!text.trim() || loading) return;
    const next = [...msgs, { role: 'user' as const, content: text }];
    setMsgs(next);
    setInput('');
    setLoading(true);
    try {
      const { data } = await supabase.functions.invoke('engine-assistant', { body: { mode, messages: next.map((m) => ({ role: m.role, content: m.content })) } });
      setMsgs([...next, { role: 'assistant', content: data?.reply || 'Sorry, no response.' }]);
    } catch (e) {
      setMsgs([...next, { role: 'assistant', content: 'Connection error. Please try again.' }]);
    }
    setLoading(false);
  };

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col lg:h-[calc(100vh-7rem)]">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100"><Sparkles className="h-5 w-5 text-indigo-600" /></div>
        <div><h2 className="text-lg font-bold text-slate-900">AI Assistant</h2><p className="text-xs text-slate-500">Powered by ChatGPT</p></div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl bg-white p-4 ring-1 ring-slate-200">
        {msgs.map((m, i) => (
          <div key={i} className={`flex gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${m.role === 'user' ? 'bg-[#ff6b35]' : 'bg-[#1a2332]'} text-white`}>
              {m.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>
            <div className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${m.role === 'user' ? 'bg-[#ff6b35] text-white' : 'bg-slate-100 text-slate-800'}`}>{m.content}</div>
          </div>
        ))}
        {loading && <div className="flex items-center gap-2 text-sm text-slate-400"><Loader2 className="h-4 w-4 animate-spin" /> Thinking...</div>}
        <div ref={endRef} />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {quick.map((q) => <button key={q.label} onClick={() => send(q.text, q.mode)} className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200 hover:ring-[#ff6b35]">{q.label}</button>)}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="mt-3 flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask the assistant..." className="flex-1 rounded-xl bg-white px-4 py-3 text-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-[#ff6b35]" />
        <button type="submit" disabled={loading} className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ff6b35] text-white shadow disabled:opacity-50"><Send className="h-5 w-5" /></button>
      </form>
    </div>
  );
}
