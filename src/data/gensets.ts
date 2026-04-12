export interface Alarm {
  id: string;
  name: string;
  unitId: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
  timestamp: string;
  status: 'Active' | 'Cleared' | 'Info';
}

export interface GensetUnit {
  id: string;
  site: string;
  address: string;
  controller: string;
  engine: string;
  status: 'Running' | 'Standby' | 'Service';
  fuelPct: number;
  fuelLitres: number;
  tankCapacity: number;
  consumptionRate: number;
  runHours: number;
  serviceIntervalHrs: number;
  hoursToService: number;
  powerKW: number;
  ratedKW: number;
  efficiency: number;
  rpm: number;
  frequency: number;
  voltage: number;
  oilPressure: number;
  coolantTemp: number;
  batteryVoltage: number;
  exhaustTemp: number;
  powerFactor: number;
  lastSeen: string;
  lastUpdate: string;
  since: string;
  lat: number;
  lng: number;
  alarms: Alarm[];
}

export const gensets: GensetUnit[] = [
  {
    id: 'GEN-101',
    site: 'Karachi Plant',
    address: 'Plot 42, SITE Industrial Area, Karachi, PK',
    controller: 'DEIF controller',
    engine: 'Cummins C275 D5',
    status: 'Running',
    fuelPct: 68,
    fuelLitres: 680,
    tankCapacity: 1000,
    consumptionRate: 38,
    runHours: 3426,
    serviceIntervalHrs: 3500,
    hoursToService: 74,
    powerKW: 186,
    ratedKW: 250,
    efficiency: 91,
    rpm: 1500,
    frequency: 50.1,
    voltage: 415,
    oilPressure: 4.8,
    coolantTemp: 82,
    batteryVoltage: 27.4,
    exhaustTemp: 385,
    powerFactor: 0.92,
    lastSeen: '2 min ago',
    lastUpdate: '12/04/2026 14:53:09',
    since: '11/04/2026 09:34:39',
    lat: 24.8607,
    lng: 67.0011,
    alarms: [],
  },
  {
    id: 'GEN-204',
    site: 'Lahore DC',
    address: 'Block D, Sundar Industrial Estate, Lahore, PK',
    controller: 'ComAp InteliLite',
    engine: 'Perkins 1106A',
    status: 'Standby',
    fuelPct: 91,
    fuelLitres: 728,
    tankCapacity: 800,
    consumptionRate: 0,
    runHours: 2118,
    serviceIntervalHrs: 2500,
    hoursToService: 382,
    powerKW: 0,
    ratedKW: 200,
    efficiency: 0,
    rpm: 0,
    frequency: 0,
    voltage: 0,
    oilPressure: 4.2,
    coolantTemp: 74,
    batteryVoltage: 26.8,
    exhaustTemp: 42,
    powerFactor: 0,
    lastSeen: '5 min ago',
    lastUpdate: '12/04/2026 14:54:52',
    since: '11/04/2026 19:00:00',
    lat: 31.5204,
    lng: 74.3587,
    alarms: [],
  },
  {
    id: 'GEN-309',
    site: 'Islamabad Hub',
    address: 'I-9 Industrial Area, Islamabad, PK',
    controller: 'DSE 7320',
    engine: 'Volvo TAD734GE',
    status: 'Service',
    fuelPct: 44,
    fuelLitres: 352,
    tankCapacity: 800,
    consumptionRate: 0,
    runHours: 4992,
    serviceIntervalHrs: 5000,
    hoursToService: -42,
    powerKW: 0,
    ratedKW: 300,
    efficiency: 0,
    rpm: 0,
    frequency: 0,
    voltage: 0,
    oilPressure: 0,
    coolantTemp: 0,
    batteryVoltage: 24.1,
    exhaustTemp: 0,
    powerFactor: 0,
    lastSeen: 'Action required',
    lastUpdate: '12/04/2026 10:22:15',
    since: '10/04/2026 08:00:00',
    lat: 33.6844,
    lng: 73.0479,
    alarms: [],
  },
  {
    id: 'GEN-412',
    site: 'Multan Site',
    address: 'Bosan Road Industrial Zone, Multan, PK',
    controller: 'DEIF AGC-4',
    engine: 'Cummins QSB7',
    status: 'Running',
    fuelPct: 57,
    fuelLitres: 456,
    tankCapacity: 800,
    consumptionRate: 28,
    runHours: 1884,
    serviceIntervalHrs: 2000,
    hoursToService: 116,
    powerKW: 132,
    ratedKW: 200,
    efficiency: 88,
    rpm: 1500,
    frequency: 50.0,
    voltage: 412,
    oilPressure: 4.6,
    coolantTemp: 79,
    batteryVoltage: 27.1,
    exhaustTemp: 362,
    powerFactor: 0.89,
    lastSeen: '1 min ago',
    lastUpdate: '12/04/2026 14:55:30',
    since: '12/04/2026 06:15:00',
    lat: 30.1575,
    lng: 71.5249,
    alarms: [],
  },
];

export const alarms: Alarm[] = [
  { id: 'a1', name: 'Service due', unitId: 'GEN-309', severity: 'Medium', timestamp: '09:14 today', status: 'Active' },
  { id: 'a2', name: 'High coolant temp', unitId: 'GEN-101', severity: 'High', timestamp: 'Cleared 03:42', status: 'Cleared' },
  { id: 'a3', name: 'Low fuel warning', unitId: 'GEN-412', severity: 'Low', timestamp: 'Cleared 22:17 yesterday', status: 'Cleared' },
  { id: 'a4', name: 'Battery voltage low', unitId: 'GEN-204', severity: 'Info', timestamp: '18:30 yesterday', status: 'Info' },
  { id: 'a5', name: 'Emergency stop test', unitId: 'GEN-309', severity: 'Info', timestamp: '14:00 yesterday', status: 'Info' },
];

export const loadProfileData = [
  { hour: '00:00', kw: 142 }, { hour: '01:00', kw: 138 }, { hour: '02:00', kw: 145 },
  { hour: '03:00', kw: 155 }, { hour: '04:00', kw: 162 }, { hour: '05:00', kw: 168 },
  { hour: '06:00', kw: 175 }, { hour: '07:00', kw: 180 }, { hour: '08:00', kw: 186 },
  { hour: '09:00', kw: 184 }, { hour: '10:00', kw: 186 }, { hour: '11:00', kw: 185 },
  { hour: '12:00', kw: 182 }, { hour: '13:00', kw: 178 }, { hour: '14:00', kw: 175 },
  { hour: '15:00', kw: 170 }, { hour: '16:00', kw: 168 }, { hour: '17:00', kw: 172 },
  { hour: '18:00', kw: 178 }, { hour: '19:00', kw: 183 }, { hour: '20:00', kw: 186 },
  { hour: '21:00', kw: 185 }, { hour: '22:00', kw: 184 }, { hour: '23:00', kw: 186 },
];

export const weeklyEnergyData = [
  { day: 'Mon', kwh: 220 }, { day: 'Tue', kwh: 260 }, { day: 'Wed', kwh: 210 },
  { day: 'Thu', kwh: 290 }, { day: 'Fri', kwh: 310 }, { day: 'Sat', kwh: 280 },
  { day: 'Sun', kwh: 330 },
];
