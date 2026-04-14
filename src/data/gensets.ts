export interface Alarm {
  id: string;
  name: string;
  unitId: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
  timestamp: string;
  status: 'Active' | 'Cleared' | 'Info';
}

export interface PhaseData {
  voltage: number;
  current: number;
  powerKW: number;
  powerKVA: number;
  powerKVAR: number;
  powerFactor: number;
}

export interface MainsData {
  available: boolean;
  voltageL1: number;
  voltageL2: number;
  voltageL3: number;
  frequency: number;
}

export interface GensetUnit {
  id: string;
  site: string;
  address: string;
  controller: string;
  controllerModel: string;
  engine: string;
  alternator: string;
  serialNumber: string;
  status: 'Running' | 'Standby' | 'Service';
  controllerMode: 'Auto' | 'Manual' | 'Test' | 'Off';

  // Fuel — Modbus registers (DSE 7320: regs 1027–1033, ComAp: 1100–1108)
  fuelPct: number;
  fuelLitres: number;
  tankCapacity: number;
  consumptionRate: number; // L/hr instantaneous
  avgConsumptionRate: number; // L/hr rolling 24h average
  totalFuelUsed: number; // lifetime litres
  fuelCostPerLitre: number; // PKR
  specificFuelConsumption: number; // g/kWh (SFC)
  fuelEfficiency: number; // kWh per litre
  lastRefillLitres: number;
  lastRefillDate: string;

  // Engine — Modbus registers (DSE: 1280–1310, ComAp: 1200–1240)
  runHours: number;
  serviceIntervalHrs: number;
  hoursToService: number;
  rpm: number;
  oilPressure: number; // bar
  coolantTemp: number; // °C
  batteryVoltage: number;
  exhaustTemp: number; // °C
  turboBoostPressure: number; // bar
  intakeAirTemp: number; // °C
  engineLoad: number; // %
  crankcasePress: number; // mbar

  // Generator 3-Phase Electrical — Modbus (DSE: 256–320, ComAp: 300–380)
  phaseL1: PhaseData;
  phaseL2: PhaseData;
  phaseL3: PhaseData;
  lineVoltageL1L2: number;
  lineVoltageL2L3: number;
  lineVoltageL3L1: number;
  frequency: number;
  powerKW: number; // total
  ratedKW: number;
  powerKVA: number;
  powerKVAR: number;
  powerFactor: number; // average
  totalEnergyKWh: number;
  totalRunEnergyKVAh: number;

  // Mains/Utility — Modbus (DSE: 512–540)
  mains: MainsData;

  // Controller
  efficiency: number;
  voltage: number; // average phase voltage (legacy compat)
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
    controllerModel: 'DSE 7320 MKII',
    engine: 'Cummins C275 D5',
    alternator: 'Stamford UCI274H',
    serialNumber: 'CMS-2024-KHI-0042',
    status: 'Running',
    controllerMode: 'Auto',
    fuelPct: 68,
    fuelLitres: 680,
    tankCapacity: 1000,
    consumptionRate: 38,
    avgConsumptionRate: 36.2,
    totalFuelUsed: 128450,
    fuelCostPerLitre: 290,
    specificFuelConsumption: 218,
    fuelEfficiency: 4.6,
    lastRefillLitres: 500,
    lastRefillDate: '11/04/2026',
    runHours: 3426,
    serviceIntervalHrs: 3500,
    hoursToService: 74,
    rpm: 1500,
    oilPressure: 4.8,
    coolantTemp: 82,
    batteryVoltage: 27.4,
    exhaustTemp: 385,
    turboBoostPressure: 1.8,
    intakeAirTemp: 42,
    engineLoad: 74,
    crankcasePress: 12,
    phaseL1: { voltage: 239, current: 285, powerKW: 63, powerKVA: 68, powerKVAR: 18, powerFactor: 0.93 },
    phaseL2: { voltage: 241, current: 278, powerKW: 62, powerKVA: 67, powerKVAR: 17, powerFactor: 0.92 },
    phaseL3: { voltage: 238, current: 282, powerKW: 61, powerKVA: 67, powerKVAR: 19, powerFactor: 0.91 },
    lineVoltageL1L2: 415,
    lineVoltageL2L3: 414,
    lineVoltageL3L1: 416,
    frequency: 50.1,
    powerKW: 186,
    ratedKW: 250,
    powerKVA: 202,
    powerKVAR: 54,
    powerFactor: 0.92,
    totalEnergyKWh: 594200,
    totalRunEnergyKVAh: 645800,
    mains: { available: true, voltageL1: 235, voltageL2: 237, voltageL3: 234, frequency: 50.0 },
    efficiency: 91,
    voltage: 415,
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
    controllerModel: 'InteliLite NT MRS 16',
    engine: 'Perkins 1106A',
    alternator: 'Leroy Somer TAL042H',
    serialNumber: 'PKN-2023-LHR-0108',
    status: 'Standby',
    controllerMode: 'Auto',
    fuelPct: 91,
    fuelLitres: 728,
    tankCapacity: 800,
    consumptionRate: 0,
    avgConsumptionRate: 24.8,
    totalFuelUsed: 52400,
    fuelCostPerLitre: 290,
    specificFuelConsumption: 225,
    fuelEfficiency: 4.4,
    lastRefillLitres: 600,
    lastRefillDate: '10/04/2026',
    runHours: 2118,
    serviceIntervalHrs: 2500,
    hoursToService: 382,
    rpm: 0,
    oilPressure: 4.2,
    coolantTemp: 32,
    batteryVoltage: 26.8,
    exhaustTemp: 42,
    turboBoostPressure: 0,
    intakeAirTemp: 35,
    engineLoad: 0,
    crankcasePress: 0,
    phaseL1: { voltage: 0, current: 0, powerKW: 0, powerKVA: 0, powerKVAR: 0, powerFactor: 0 },
    phaseL2: { voltage: 0, current: 0, powerKW: 0, powerKVA: 0, powerKVAR: 0, powerFactor: 0 },
    phaseL3: { voltage: 0, current: 0, powerKW: 0, powerKVA: 0, powerKVAR: 0, powerFactor: 0 },
    lineVoltageL1L2: 0,
    lineVoltageL2L3: 0,
    lineVoltageL3L1: 0,
    frequency: 0,
    powerKW: 0,
    ratedKW: 200,
    powerKVA: 0,
    powerKVAR: 0,
    powerFactor: 0,
    totalEnergyKWh: 186400,
    totalRunEnergyKVAh: 212500,
    mains: { available: true, voltageL1: 238, voltageL2: 236, voltageL3: 239, frequency: 50.0 },
    efficiency: 0,
    voltage: 0,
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
    controllerModel: 'DSE 7320 MKII',
    engine: 'Volvo TAD734GE',
    alternator: 'Stamford HCI434E',
    serialNumber: 'VLV-2022-ISB-0309',
    status: 'Service',
    controllerMode: 'Off',
    fuelPct: 44,
    fuelLitres: 352,
    tankCapacity: 800,
    consumptionRate: 0,
    avgConsumptionRate: 32.5,
    totalFuelUsed: 162200,
    fuelCostPerLitre: 290,
    specificFuelConsumption: 232,
    fuelEfficiency: 4.3,
    lastRefillLitres: 400,
    lastRefillDate: '08/04/2026',
    runHours: 4992,
    serviceIntervalHrs: 5000,
    hoursToService: -42,
    rpm: 0,
    oilPressure: 0,
    coolantTemp: 0,
    batteryVoltage: 24.1,
    exhaustTemp: 0,
    turboBoostPressure: 0,
    intakeAirTemp: 38,
    engineLoad: 0,
    crankcasePress: 0,
    phaseL1: { voltage: 0, current: 0, powerKW: 0, powerKVA: 0, powerKVAR: 0, powerFactor: 0 },
    phaseL2: { voltage: 0, current: 0, powerKW: 0, powerKVA: 0, powerKVAR: 0, powerFactor: 0 },
    phaseL3: { voltage: 0, current: 0, powerKW: 0, powerKVA: 0, powerKVAR: 0, powerFactor: 0 },
    lineVoltageL1L2: 0,
    lineVoltageL2L3: 0,
    lineVoltageL3L1: 0,
    frequency: 0,
    powerKW: 0,
    ratedKW: 300,
    powerKVA: 0,
    powerKVAR: 0,
    powerFactor: 0,
    totalEnergyKWh: 412800,
    totalRunEnergyKVAh: 468200,
    mains: { available: false, voltageL1: 0, voltageL2: 0, voltageL3: 0, frequency: 0 },
    efficiency: 0,
    voltage: 0,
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
    controllerModel: 'DEIF AGC-4 MK2',
    engine: 'Cummins QSB7',
    alternator: 'Stamford UCI274C',
    serialNumber: 'CMS-2024-MLT-0412',
    status: 'Running',
    controllerMode: 'Auto',
    fuelPct: 57,
    fuelLitres: 456,
    tankCapacity: 800,
    consumptionRate: 28,
    avgConsumptionRate: 26.4,
    totalFuelUsed: 49700,
    fuelCostPerLitre: 290,
    specificFuelConsumption: 212,
    fuelEfficiency: 4.7,
    lastRefillLitres: 350,
    lastRefillDate: '11/04/2026',
    runHours: 1884,
    serviceIntervalHrs: 2000,
    hoursToService: 116,
    rpm: 1500,
    oilPressure: 4.6,
    coolantTemp: 79,
    batteryVoltage: 27.1,
    exhaustTemp: 362,
    turboBoostPressure: 1.6,
    intakeAirTemp: 44,
    engineLoad: 66,
    crankcasePress: 10,
    phaseL1: { voltage: 237, current: 198, powerKW: 44, powerKVA: 47, powerKVAR: 12, powerFactor: 0.90 },
    phaseL2: { voltage: 239, current: 195, powerKW: 44, powerKVA: 47, powerKVAR: 13, powerFactor: 0.89 },
    phaseL3: { voltage: 236, current: 200, powerKW: 44, powerKVA: 47, powerKVAR: 12, powerFactor: 0.88 },
    lineVoltageL1L2: 412,
    lineVoltageL2L3: 411,
    lineVoltageL3L1: 413,
    frequency: 50.0,
    powerKW: 132,
    ratedKW: 200,
    powerKVA: 141,
    powerKVAR: 37,
    powerFactor: 0.89,
    totalEnergyKWh: 248600,
    totalRunEnergyKVAh: 279300,
    mains: { available: true, voltageL1: 232, voltageL2: 234, voltageL3: 231, frequency: 49.9 },
    efficiency: 88,
    voltage: 412,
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
