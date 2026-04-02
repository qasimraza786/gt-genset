import { GensetUnit } from './gensets';

export interface MaintenanceRecord {
  id: string;
  unitId: string;
  type: 'Scheduled' | 'Corrective' | 'Inspection' | 'Emergency';
  description: string;
  technician: string;
  date: string;
  duration: string;
  parts: string[];
  cost: number;
  status: 'Completed' | 'Pending' | 'In progress';
}

export interface HistoricalDataPoint {
  timestamp: string;
  rpm: number;
  voltage: number;
  coolantTemp: number;
  oilPressure: number;
  frequency: number;
  loadKW: number;
}

export interface FuelRecord {
  date: string;
  consumed: number;
  refilled: number;
  level: number;
  avgRate: number;
  runtime: number;
}

// 7-day historical trend data (hourly samples condensed to key points)
export const getHistoricalData = (unitId: string): HistoricalDataPoint[] => {
  const base: Record<string, { rpm: number; voltage: number; coolant: number; oil: number; freq: number; load: number }> = {
    'GEN-101': { rpm: 1500, voltage: 415, coolant: 82, oil: 4.8, freq: 50.1, load: 186 },
    'GEN-204': { rpm: 0, voltage: 0, coolant: 74, oil: 4.2, freq: 0, load: 0 },
    'GEN-309': { rpm: 0, voltage: 0, coolant: 0, oil: 0, freq: 0, load: 0 },
    'GEN-412': { rpm: 1500, voltage: 412, coolant: 79, oil: 4.6, freq: 50.0, load: 132 },
  };
  const b = base[unitId] || base['GEN-101'];
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const points: HistoricalDataPoint[] = [];

  days.forEach((day) => {
    for (let h = 0; h < 24; h += 4) {
      const jitter = () => (Math.random() - 0.5) * 2;
      const running = b.rpm > 0;
      points.push({
        timestamp: `${day} ${String(h).padStart(2, '0')}:00`,
        rpm: running ? Math.round(b.rpm + jitter() * 15) : 0,
        voltage: running ? Math.round(b.voltage + jitter() * 5) : 0,
        coolantTemp: running ? Math.round(b.coolant + jitter() * 4) : Math.round(25 + jitter() * 2),
        oilPressure: running ? +(b.oil + jitter() * 0.3).toFixed(1) : 0,
        frequency: running ? +(b.freq + jitter() * 0.15).toFixed(2) : 0,
        loadKW: running ? Math.round(b.load + jitter() * 20) : 0,
      });
    }
  });
  return points;
};

export const getMaintenanceRecords = (unitId: string): MaintenanceRecord[] => {
  const allRecords: MaintenanceRecord[] = [
    {
      id: 'm1', unitId: 'GEN-101', type: 'Scheduled', description: 'Oil & filter change — 500-hour service',
      technician: 'Bilal Hussain', date: '2024-12-18', duration: '2.5 hrs',
      parts: ['Oil filter (Fleetguard LF16015)', 'Engine oil 15W-40 (18L)', 'Drain plug gasket'],
      cost: 12400, status: 'Completed',
    },
    {
      id: 'm2', unitId: 'GEN-101', type: 'Corrective', description: 'Coolant thermostat replacement — high temp alarm',
      technician: 'Asad Raza', date: '2024-11-29', duration: '4 hrs',
      parts: ['Thermostat assembly (Cummins 3928639)', 'Coolant 5L', 'Gasket set'],
      cost: 28500, status: 'Completed',
    },
    {
      id: 'm3', unitId: 'GEN-101', type: 'Inspection', description: 'Annual load bank test & AVR calibration',
      technician: 'Kamran Ali', date: '2024-10-05', duration: '6 hrs',
      parts: [], cost: 8000, status: 'Completed',
    },
    {
      id: 'm4', unitId: 'GEN-101', type: 'Scheduled', description: 'Air filter replacement — 1000-hour service',
      technician: 'Bilal Hussain', date: '2024-08-14', duration: '1 hr',
      parts: ['Air filter (Fleetguard AF25708)', 'Pre-filter element'],
      cost: 6200, status: 'Completed',
    },
    {
      id: 'm5', unitId: 'GEN-309', type: 'Scheduled', description: 'Full 5000-hour major overhaul — OVERDUE',
      technician: 'Unassigned', date: '2025-01-02', duration: '—',
      parts: ['Complete gasket kit', 'Injector set (6x)', 'Turbo cartridge', 'Cylinder liner kit'],
      cost: 0, status: 'Pending',
    },
    {
      id: 'm6', unitId: 'GEN-309', type: 'Emergency', description: 'Turbo boost leak repair — shutdown event',
      technician: 'Asad Raza', date: '2024-12-10', duration: '8 hrs',
      parts: ['Turbo hose clamp set', 'Boost pipe gasket', 'Intercooler hose'],
      cost: 18900, status: 'Completed',
    },
    {
      id: 'm7', unitId: 'GEN-204', type: 'Scheduled', description: 'Battery replacement & charging system check',
      technician: 'Kamran Ali', date: '2024-12-22', duration: '1.5 hrs',
      parts: ['Battery 12V 200Ah (x2)', 'Battery terminals', 'Cable lugs'],
      cost: 34000, status: 'Completed',
    },
    {
      id: 'm8', unitId: 'GEN-412', type: 'Inspection', description: 'Fuel system inspection — injector spray test',
      technician: 'Bilal Hussain', date: '2024-12-30', duration: '3 hrs',
      parts: ['Fuel filter (primary)', 'Fuel filter (secondary)'],
      cost: 9800, status: 'Completed',
    },
    {
      id: 'm9', unitId: 'GEN-412', type: 'Scheduled', description: 'Coolant flush & refill — antifreeze top-up',
      technician: 'Asad Raza', date: '2024-11-15', duration: '2 hrs',
      parts: ['Coolant 20L (ELC)', 'Radiator cap', 'Hose clamps'],
      cost: 7600, status: 'Completed',
    },
  ];
  return allRecords.filter(r => r.unitId === unitId);
};

export const getFuelRecords = (unitId: string): FuelRecord[] => {
  const configs: Record<string, { baseLevel: number; rate: number; running: boolean }> = {
    'GEN-101': { baseLevel: 68, rate: 38, running: true },
    'GEN-204': { baseLevel: 91, rate: 0, running: false },
    'GEN-309': { baseLevel: 44, rate: 0, running: false },
    'GEN-412': { baseLevel: 57, rate: 28, running: true },
  };
  const c = configs[unitId] || configs['GEN-101'];
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  let level = c.baseLevel + 25; // start of week

  return days.map(day => {
    const runtime = c.running ? +(8 + Math.random() * 14).toFixed(1) : 0;
    const consumed = c.running ? Math.round(c.rate * runtime) : 0;
    const refilled = day === 'Thu' && c.running ? Math.round(consumed * 2.5) : 0;
    level = Math.max(5, Math.min(100, level - (consumed / 10) + (refilled / 10)));
    return {
      date: day,
      consumed,
      refilled,
      level: Math.round(level),
      avgRate: c.rate,
      runtime,
    };
  });
};
