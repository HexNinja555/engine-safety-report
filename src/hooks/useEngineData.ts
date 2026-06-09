import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Engine, Maintenance, Performance, SafetyReport } from '@/data/seed';

export function useEngineData() {
  const { user } = useAuth();
  const [engines, setEngines] = useState<Engine[]>([]);
  const [maintenance, setMaintenance] = useState<Maintenance[]>([]);
  const [performance, setPerformance] = useState<Performance[]>([]);
  const [safety, setSafety] = useState<SafetyReport[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [e, m, p, s] = await Promise.all([
      supabase.from('engines').select('*').order('id'),
      supabase.from('maintenance').select('*').order('date', { ascending: false }),
      supabase.from('performance').select('*'),
      supabase.from('safety_reports').select('*').order('date', { ascending: false }),
    ]);
    if (e.data) setEngines(e.data.map((x: any) => ({
      id: x.id, name: x.name, type: x.type, serial: x.serial, status: x.status, hours: x.hours,
      health: x.health, location: x.location, lat: x.lat, lng: x.lng, image: x.image, lastService: x.last_service,
    })));
    if (m.data) setMaintenance(m.data.map((x: any) => ({
      id: x.id, engineId: x.engine_id, date: x.date, performed: x.performed, parts: x.parts || '',
      notes: x.notes || '', technician: x.technician || '', status: x.status,
    })));
    if (p.data) {
      const order = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      setPerformance((p.data as any[]).map((x) => ({ month: x.month, rpm: x.rpm, fuel: x.fuel, temp: x.temp, pressure: x.pressure, hours: x.hours }))
        .sort((a, b) => order.indexOf(a.month) - order.indexOf(b.month)));
    }
    if (s.data) setSafety(s.data.map((x: any) => ({
      id: x.id, employee: x.employee, role: x.role, date: x.date, type: x.type, severity: x.severity,
      location: x.location, lat: x.lat, lng: x.lng, description: x.description || '', status: x.status,
    })));
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // realtime sync across users
  useEffect(() => {
    if (!user) return;
    const ch = supabase.channel('engine-data')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'maintenance' }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'safety_reports' }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'engines' }, fetchAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user, fetchAll]);

  const addMaintenance = async (m: Omit<Maintenance, 'id' | 'date'>) => {
    const { error } = await supabase.from('maintenance').insert({
      engine_id: m.engineId, performed: m.performed, parts: m.parts, notes: m.notes,
      technician: m.technician, status: m.status, created_by: user?.id,
    });
    if (!error) fetchAll();
    return error?.message || null;
  };

  const toggleMaintenance = async (id: string, status: 'completed' | 'pending') => {
    await supabase.from('maintenance').update({ status }).eq('id', id);
    fetchAll();
  };

  const addSafety = async (s: Omit<SafetyReport, 'id' | 'date' | 'lat' | 'lng' | 'status'> & { lat?: number; lng?: number }) => {
    const { error } = await supabase.from('safety_reports').insert({
      employee: s.employee, role: s.role, type: s.type, severity: s.severity, location: s.location,
      lat: s.lat ?? 37.77, lng: s.lng ?? -122.41, description: s.description, status: 'open', created_by: user?.id,
    });
    if (!error) fetchAll();
    return error?.message || null;
  };

  const updateSafetyStatus = async (id: string, status: 'open' | 'investigating' | 'resolved') => {
    await supabase.from('safety_reports').update({ status }).eq('id', id);
    fetchAll();
  };

  return { engines, maintenance, performance, safety, loading, addMaintenance, toggleMaintenance, addSafety, updateSafetyStatus, refetch: fetchAll };
}
