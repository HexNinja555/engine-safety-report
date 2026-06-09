export type EngineStatus = 'active' | 'maintenance' | 'critical';
export type Severity = 'low' | 'medium' | 'high' | 'critical';

export interface Engine {
  id: string;
  name: string;
  type: string;
  serial: string;
  status: EngineStatus;
  hours: number;
  health: number; // 0-100
  location: string;
  lat: number;
  lng: number;
  image: string;
  lastService: string;
}

export interface Maintenance {
  id: string;
  engineId: string;
  date: string;
  performed: string;
  parts: string;
  notes: string;
  technician: string;
  status: 'completed' | 'pending';
}

export interface Performance {
  month: string;
  rpm: number;
  fuel: number;
  temp: number;
  pressure: number;
  hours: number;
}

export interface SafetyReport {
  id: string;
  employee: string;
  role: string;
  date: string;
  type: string;
  severity: Severity;
  location: string;
  lat: number;
  lng: number;
  description: string;
  status: 'open' | 'investigating' | 'resolved';
}

const IMGS = [
  'https://d64gsuwffb70l.cloudfront.net/6a287564724f140982434c91_1781036546162_16673d1c.jpg',
  'https://d64gsuwffb70l.cloudfront.net/6a287564724f140982434c91_1781036545674_c5ea9d8f.png',
  'https://d64gsuwffb70l.cloudfront.net/6a287564724f140982434c91_1781036545238_6687f9b3.jpg',
  'https://d64gsuwffb70l.cloudfront.net/6a287564724f140982434c91_1781036545482_e291ac8c.jpg',
];
export const HERO = 'https://d64gsuwffb70l.cloudfront.net/6a287564724f140982434c91_1781036588499_dfe81222.png';

const statuses: EngineStatus[] = ['active', 'active', 'active', 'maintenance', 'active', 'critical', 'active', 'maintenance', 'active', 'active', 'active', 'critical'];
const types = ['Marine Diesel', 'Gas Turbine', 'Generator', 'Compressor', 'Pump Drive', 'Propulsion'];
const locs = ['Bay 1 Dock', 'North Yard', 'Pier 4', 'Workshop A', 'Engine Room 2', 'Dry Dock 3'];

export const ENGINES: Engine[] = Array.from({ length: 12 }).map((_, i) => ({
  id: `ENG-${String(i + 101)}`,
  name: `Unit ${types[i % types.length]} ${i + 1}`,
  type: types[i % types.length],
  serial: `SN-${(48211 + i * 137)}`,
  status: statuses[i],
  hours: 1200 + i * 437,
  health: [92, 88, 95, 64, 90, 38, 86, 71, 94, 89, 97, 42][i],
  location: locs[i % locs.length],
  lat: 37.77 + (i % 6) * 0.012 - 0.03,
  lng: -122.41 + Math.floor(i / 6) * 0.02 - 0.01 + (i % 4) * 0.006,
  image: IMGS[i % IMGS.length],
  lastService: `2026-0${(i % 5) + 1}-1${i % 9}`,
}));

export const MAINTENANCE: Maintenance[] = [
  { id: 'M-001', engineId: 'ENG-101', date: '2026-05-28', performed: 'Oil & filter change', parts: 'Oil filter x1, 15W-40 oil 20L', notes: 'Smooth operation, no leaks detected.', technician: 'J. Rivera', status: 'completed' },
  { id: 'M-002', engineId: 'ENG-106', date: '2026-06-02', performed: 'Cooling system flush', parts: 'Coolant 12L, gasket set', notes: 'Overheating risk addressed. Re-inspect in 30 days.', technician: 'M. Chen', status: 'pending' },
  { id: 'M-003', engineId: 'ENG-104', date: '2026-06-04', performed: 'Belt replacement', parts: 'Drive belt x2', notes: 'Belt showed wear. Replaced both.', technician: 'A. Patel', status: 'completed' },
  { id: 'M-004', engineId: 'ENG-112', date: '2026-06-05', performed: 'Turbo inspection', parts: 'None', notes: 'Critical wear found on turbo bearing. Order parts.', technician: 'J. Rivera', status: 'pending' },
  { id: 'M-005', engineId: 'ENG-108', date: '2026-06-06', performed: 'Injector cleaning', parts: 'Injector kit', notes: 'Fuel efficiency improved post-service.', technician: 'S. Okafor', status: 'completed' },
  { id: 'M-006', engineId: 'ENG-103', date: '2026-06-07', performed: 'Routine inspection', parts: 'None', notes: 'All systems nominal.', technician: 'M. Chen', status: 'completed' },
];

export const PERFORMANCE: Performance[] = [
  { month: 'Jan', rpm: 1820, fuel: 42, temp: 88, pressure: 4.2, hours: 410 },
  { month: 'Feb', rpm: 1790, fuel: 44, temp: 90, pressure: 4.1, hours: 388 },
  { month: 'Mar', rpm: 1850, fuel: 41, temp: 87, pressure: 4.3, hours: 432 },
  { month: 'Apr', rpm: 1880, fuel: 39, temp: 85, pressure: 4.4, hours: 451 },
  { month: 'May', rpm: 1810, fuel: 43, temp: 92, pressure: 4.0, hours: 398 },
  { month: 'Jun', rpm: 1900, fuel: 38, temp: 84, pressure: 4.5, hours: 470 },
];

export const SAFETY: SafetyReport[] = [
  { id: 'S-001', employee: 'EMP-204 · L. Nguyen', role: 'Technician', date: '2026-06-01', type: 'Slip / Trip', severity: 'low', location: 'Workshop A', lat: 37.762, lng: -122.405, description: 'Oil spill near workbench caused minor slip. No injury.', status: 'resolved' },
  { id: 'S-002', employee: 'EMP-118 · D. Brooks', role: 'Operator', date: '2026-06-03', type: 'Equipment Failure', severity: 'high', location: 'Engine Room 2', lat: 37.770, lng: -122.418, description: 'Hydraulic line burst during pressure test. Area evacuated.', status: 'investigating' },
  { id: 'S-003', employee: 'EMP-309 · K. Adeyemi', role: 'Technician', date: '2026-06-05', type: 'Burn', severity: 'critical', location: 'Pier 4', lat: 37.758, lng: -122.420, description: 'Contact with hot exhaust manifold. First aid administered.', status: 'open' },
  { id: 'S-004', employee: 'EMP-201 · R. Silva', role: 'Manager', date: '2026-06-06', type: 'Near Miss', severity: 'medium', location: 'North Yard', lat: 37.781, lng: -122.413, description: 'Forklift near miss with pedestrian. Reviewed traffic plan.', status: 'resolved' },
];
