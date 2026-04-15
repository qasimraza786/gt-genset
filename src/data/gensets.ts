export interface Alarm {
  id: string;
  name: string;
  unitId: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
  timestamp: string;
  status: 'Active' | 'Cleared' | 'Info';
}

export interface ActiveAlarm {
  code: string;
  description: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  timestamp: string;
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

export interface LEDStatus {
  stop: boolean;
  auto: boolean;
  manual: boolean;
  test: boolean;
  genAvailable: boolean;
  genBreaker: boolean;
  mainsAvailable: boolean;
  mainsBreaker: boolean;
}

export type EngineState = 'Stopped' | 'Pre-heat' | 'Cranking' | 'Running' | 'Cooling' | 'Stopping';
export type GeneratorState = 'Not Available' | 'Available' | 'On Load';
export type MainsState = 'Not Available' | 'Available' | 'Return';

export interface FuelTheftEvent {
  id: string;
  unitId: string;
  timestamp: string;
  expectedLevel: number;
  actualLevel: number;
  discrepancyLitres: number;
  severity: 'Critical' | 'High' | 'Medium';
  status: 'Active' | 'Investigated' | 'Cleared';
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
  fuelPct: number;
  fuelLitres: number;
  tankCapacity: number;
  consumptionRate: number;
  avgConsumptionRate: number;
  totalFuelUsed: number;
  fuelCostPerLitre: number;
  specificFuelConsumption: number;
  fuelEfficiency: number;
  lastRefillLitres: number;
  lastRefillDate: string;
  runHours: number;
  serviceIntervalHrs: number;
  hoursToService: number;
  rpm: number;
  oilPressure: number;
  oilTemp: number;
  coolantTemp: number;
  batteryVoltage: number;
  chargeAltVoltage: number;
  exhaustTemp: number;
  turboBoostPressure: number;
  intakeAirTemp: number;
  engineLoad: number;
  crankcasePress: number;
  engineStarts: number;
  phaseL1: PhaseData;
  phaseL2: PhaseData;
  phaseL3: PhaseData;
  lineVoltageL1L2: number;
  lineVoltageL2L3: number;
  lineVoltageL3L1: number;
  earthCurrent: number;
  frequency: number;
  powerKW: number;
  ratedKW: number;
  powerKVA: number;
  powerKVAR: number;
  powerFactor: number;
  totalEnergyKWh: number;
  totalRunEnergyKVAh: number;
  mains: MainsData;
  engineState: EngineState;
  generatorState: GeneratorState;
  mainsStateValue: MainsState;
  leds: LEDStatus;
  efficiency: number;
  voltage: number;
  lastSeen: string;
  lastUpdate: string;
  since: string;
  lat: number;
  lng: number;
  alarms: Alarm[];
  // New fields
  activeAlarms: ActiveAlarm[];
  batteryCCA: number;
  engineHoursTrip: number;
  numberOfFailedStarts: number;
  airFilterPct: number;
  fuelFilterPct: number;
  oilFilterPct: number;
  coolantLevelPct: number;
  lastServiceDate: string;
  nextServiceDate: string;
}

const runningPhase = (v: number, a: number, kw: number): PhaseData => ({
  voltage: v, current: a, powerKW: kw, powerKVA: Math.round(kw * 1.08), powerKVAR: Math.round(kw * 0.28), powerFactor: +(0.88 + Math.random() * 0.07).toFixed(2),
});
const offPhase: PhaseData = { voltage: 0, current: 0, powerKW: 0, powerKVA: 0, powerKVAR: 0, powerFactor: 0 };

export const gensets: GensetUnit[] = [
  {
    id: 'GEN-101', site: 'Kinshasa Central', address: 'Zone Industrielle de Limete, Kinshasa',
    controller: 'DSE', controllerModel: 'DSE 7320 MKII',
    engine: 'Cummins C275 D5', alternator: 'Stamford UCI274H', serialNumber: 'CMS-2024-KIN-0042',
    status: 'Running', controllerMode: 'Auto',
    fuelPct: 68, fuelLitres: 680, tankCapacity: 1000,
    consumptionRate: 38, avgConsumptionRate: 36.2, totalFuelUsed: 128450,
    fuelCostPerLitre: 3200, specificFuelConsumption: 218, fuelEfficiency: 4.6,
    lastRefillLitres: 500, lastRefillDate: '11/04/2026',
    runHours: 3426, serviceIntervalHrs: 3500, hoursToService: 74,
    rpm: 1500, oilPressure: 4.8, oilTemp: 92, coolantTemp: 82,
    batteryVoltage: 27.4, chargeAltVoltage: 28.2, exhaustTemp: 385,
    turboBoostPressure: 1.8, intakeAirTemp: 42, engineLoad: 74, crankcasePress: 12, engineStarts: 1842,
    phaseL1: runningPhase(239, 285, 63), phaseL2: runningPhase(241, 278, 62), phaseL3: runningPhase(238, 282, 61),
    lineVoltageL1L2: 415, lineVoltageL2L3: 414, lineVoltageL3L1: 416, earthCurrent: 0.8,
    frequency: 50.1, powerKW: 186, ratedKW: 250, powerKVA: 202, powerKVAR: 54, powerFactor: 0.92,
    totalEnergyKWh: 594200, totalRunEnergyKVAh: 645800,
    mains: { available: true, voltageL1: 235, voltageL2: 237, voltageL3: 234, frequency: 50.0 },
    engineState: 'Running', generatorState: 'On Load', mainsStateValue: 'Available',
    leds: { stop: false, auto: true, manual: false, test: false, genAvailable: true, genBreaker: true, mainsAvailable: true, mainsBreaker: false },
    efficiency: 91, voltage: 415,
    lastSeen: '2 min ago', lastUpdate: '12/04/2026 14:53:09', since: '11/04/2026 09:34:39',
    lat: -4.3250, lng: 15.3222, alarms: [],
    activeAlarms: [], batteryCCA: 620, engineHoursTrip: 142,
    numberOfFailedStarts: 3, airFilterPct: 72, fuelFilterPct: 65, oilFilterPct: 58, coolantLevelPct: 94,
    lastServiceDate: '15/03/2026', nextServiceDate: '20/04/2026',
  },
  {
    id: 'GEN-204', site: 'Lubumbashi Mine', address: 'Route de Kipushi, Zone Industrielle, Lubumbashi',
    controller: 'ComAp', controllerModel: 'InteliLite NT MRS 16',
    engine: 'Perkins 1106A', alternator: 'Leroy Somer TAL042H', serialNumber: 'PKN-2023-LUB-0108',
    status: 'Standby', controllerMode: 'Auto',
    fuelPct: 91, fuelLitres: 728, tankCapacity: 800,
    consumptionRate: 0, avgConsumptionRate: 24.8, totalFuelUsed: 52400,
    fuelCostPerLitre: 3200, specificFuelConsumption: 225, fuelEfficiency: 4.4,
    lastRefillLitres: 600, lastRefillDate: '10/04/2026',
    runHours: 2118, serviceIntervalHrs: 2500, hoursToService: 382,
    rpm: 0, oilPressure: 4.2, oilTemp: 35, coolantTemp: 32,
    batteryVoltage: 26.8, chargeAltVoltage: 0, exhaustTemp: 42,
    turboBoostPressure: 0, intakeAirTemp: 35, engineLoad: 0, crankcasePress: 0, engineStarts: 968,
    phaseL1: offPhase, phaseL2: offPhase, phaseL3: offPhase,
    lineVoltageL1L2: 0, lineVoltageL2L3: 0, lineVoltageL3L1: 0, earthCurrent: 0,
    frequency: 0, powerKW: 0, ratedKW: 200, powerKVA: 0, powerKVAR: 0, powerFactor: 0,
    totalEnergyKWh: 186400, totalRunEnergyKVAh: 212500,
    mains: { available: true, voltageL1: 238, voltageL2: 236, voltageL3: 239, frequency: 50.0 },
    engineState: 'Stopped', generatorState: 'Not Available', mainsStateValue: 'Available',
    leds: { stop: false, auto: true, manual: false, test: false, genAvailable: false, genBreaker: false, mainsAvailable: true, mainsBreaker: true },
    efficiency: 0, voltage: 0,
    lastSeen: '5 min ago', lastUpdate: '12/04/2026 14:54:52', since: '11/04/2026 19:00:00',
    lat: -11.6647, lng: 27.4794, alarms: [],
    activeAlarms: [], batteryCCA: 580, engineHoursTrip: 0,
    numberOfFailedStarts: 1, airFilterPct: 88, fuelFilterPct: 82, oilFilterPct: 75, coolantLevelPct: 97,
    lastServiceDate: '01/03/2026', nextServiceDate: '15/06/2026',
  },
  {
    id: 'GEN-309', site: 'Goma North', address: 'Avenue du Lac, Quartier Himbi, Goma',
    controller: 'DSE', controllerModel: 'DSE 7320 MKII',
    engine: 'Volvo TAD734GE', alternator: 'Stamford HCI434E', serialNumber: 'VLV-2022-GOM-0309',
    status: 'Service', controllerMode: 'Off',
    fuelPct: 44, fuelLitres: 352, tankCapacity: 800,
    consumptionRate: 0, avgConsumptionRate: 32.5, totalFuelUsed: 162200,
    fuelCostPerLitre: 3200, specificFuelConsumption: 232, fuelEfficiency: 4.3,
    lastRefillLitres: 400, lastRefillDate: '08/04/2026',
    runHours: 4992, serviceIntervalHrs: 5000, hoursToService: -42,
    rpm: 0, oilPressure: 0, oilTemp: 0, coolantTemp: 0,
    batteryVoltage: 24.1, chargeAltVoltage: 0, exhaustTemp: 0,
    turboBoostPressure: 0, intakeAirTemp: 38, engineLoad: 0, crankcasePress: 0, engineStarts: 2415,
    phaseL1: offPhase, phaseL2: offPhase, phaseL3: offPhase,
    lineVoltageL1L2: 0, lineVoltageL2L3: 0, lineVoltageL3L1: 0, earthCurrent: 0,
    frequency: 0, powerKW: 0, ratedKW: 300, powerKVA: 0, powerKVAR: 0, powerFactor: 0,
    totalEnergyKWh: 412800, totalRunEnergyKVAh: 468200,
    mains: { available: false, voltageL1: 0, voltageL2: 0, voltageL3: 0, frequency: 0 },
    engineState: 'Stopped', generatorState: 'Not Available', mainsStateValue: 'Not Available',
    leds: { stop: true, auto: false, manual: false, test: false, genAvailable: false, genBreaker: false, mainsAvailable: false, mainsBreaker: false },
    efficiency: 0, voltage: 0,
    lastSeen: 'Action required', lastUpdate: '12/04/2026 10:22:15', since: '10/04/2026 08:00:00',
    lat: -1.6585, lng: 29.2206, alarms: [],
    activeAlarms: [
      { code: 'E142', description: 'Service overdue — 42 hrs past interval', severity: 'High', timestamp: '10/04/2026 08:00' },
      { code: 'W018', description: 'Oil filter replacement required', severity: 'Medium', timestamp: '10/04/2026 08:00' },
    ],
    batteryCCA: 440, engineHoursTrip: 0,
    numberOfFailedStarts: 8, airFilterPct: 22, fuelFilterPct: 18, oilFilterPct: 12, coolantLevelPct: 78,
    lastServiceDate: '10/02/2026', nextServiceDate: 'OVERDUE',
  },
  {
    id: 'GEN-412', site: 'Kolwezi Mining', address: 'Route Nationale 39, Zone Minière, Kolwezi',
    controller: 'Datakom', controllerModel: 'DKG-309',
    engine: 'Cummins QSB7', alternator: 'Stamford UCI274C', serialNumber: 'CMS-2024-KOL-0412',
    status: 'Running', controllerMode: 'Auto',
    fuelPct: 57, fuelLitres: 456, tankCapacity: 800,
    consumptionRate: 28, avgConsumptionRate: 26.4, totalFuelUsed: 49700,
    fuelCostPerLitre: 3200, specificFuelConsumption: 212, fuelEfficiency: 4.7,
    lastRefillLitres: 350, lastRefillDate: '11/04/2026',
    runHours: 1884, serviceIntervalHrs: 2000, hoursToService: 116,
    rpm: 1500, oilPressure: 4.6, oilTemp: 88, coolantTemp: 79,
    batteryVoltage: 27.1, chargeAltVoltage: 27.8, exhaustTemp: 362,
    turboBoostPressure: 1.6, intakeAirTemp: 44, engineLoad: 66, crankcasePress: 10, engineStarts: 1102,
    phaseL1: runningPhase(237, 198, 44), phaseL2: runningPhase(239, 195, 44), phaseL3: runningPhase(236, 200, 44),
    lineVoltageL1L2: 412, lineVoltageL2L3: 411, lineVoltageL3L1: 413, earthCurrent: 0.5,
    frequency: 50.0, powerKW: 132, ratedKW: 200, powerKVA: 141, powerKVAR: 37, powerFactor: 0.89,
    totalEnergyKWh: 248600, totalRunEnergyKVAh: 279300,
    mains: { available: true, voltageL1: 232, voltageL2: 234, voltageL3: 231, frequency: 49.9 },
    engineState: 'Running', generatorState: 'On Load', mainsStateValue: 'Available',
    leds: { stop: false, auto: true, manual: false, test: false, genAvailable: true, genBreaker: true, mainsAvailable: true, mainsBreaker: false },
    efficiency: 88, voltage: 412,
    lastSeen: '1 min ago', lastUpdate: '12/04/2026 14:55:30', since: '12/04/2026 06:15:00',
    lat: -10.7167, lng: 25.4667, alarms: [],
    activeAlarms: [
      { code: 'A003', description: 'Fuel theft suspected — 168L discrepancy', severity: 'Critical', timestamp: '12/04/2026 02:45' },
    ],
    batteryCCA: 600, engineHoursTrip: 86,
    numberOfFailedStarts: 2, airFilterPct: 80, fuelFilterPct: 74, oilFilterPct: 68, coolantLevelPct: 92,
    lastServiceDate: '20/03/2026', nextServiceDate: '25/05/2026',
  },
  {
    id: 'GEN-503', site: 'Mbuji-Mayi Depot', address: 'Avenue Kalonji, Centre Ville, Mbuji-Mayi',
    controller: 'ComAp', controllerModel: 'InteliGen NT BaseBox',
    engine: 'MTU 6R0120', alternator: 'Mecc Alte ECO38-2L', serialNumber: 'MTU-2023-MBJ-0503',
    status: 'Running', controllerMode: 'Auto',
    fuelPct: 73, fuelLitres: 876, tankCapacity: 1200,
    consumptionRate: 42, avgConsumptionRate: 39.8, totalFuelUsed: 198600,
    fuelCostPerLitre: 3200, specificFuelConsumption: 208, fuelEfficiency: 4.8,
    lastRefillLitres: 700, lastRefillDate: '12/04/2026',
    runHours: 5012, serviceIntervalHrs: 5000, hoursToService: -12,
    rpm: 1500, oilPressure: 5.1, oilTemp: 94, coolantTemp: 84,
    batteryVoltage: 27.8, chargeAltVoltage: 28.5, exhaustTemp: 398,
    turboBoostPressure: 2.0, intakeAirTemp: 40, engineLoad: 78, crankcasePress: 14, engineStarts: 2680,
    phaseL1: runningPhase(240, 320, 72), phaseL2: runningPhase(238, 315, 70), phaseL3: runningPhase(241, 318, 71),
    lineVoltageL1L2: 416, lineVoltageL2L3: 415, lineVoltageL3L1: 417, earthCurrent: 0.6,
    frequency: 50.0, powerKW: 213, ratedKW: 275, powerKVA: 232, powerKVAR: 61, powerFactor: 0.92,
    totalEnergyKWh: 782400, totalRunEnergyKVAh: 850200,
    mains: { available: true, voltageL1: 236, voltageL2: 238, voltageL3: 235, frequency: 50.0 },
    engineState: 'Running', generatorState: 'On Load', mainsStateValue: 'Available',
    leds: { stop: false, auto: true, manual: false, test: false, genAvailable: true, genBreaker: true, mainsAvailable: true, mainsBreaker: false },
    efficiency: 93, voltage: 416,
    lastSeen: '1 min ago', lastUpdate: '12/04/2026 14:56:10', since: '12/04/2026 02:30:00',
    lat: -6.1500, lng: 23.6000, alarms: [],
    activeAlarms: [
      { code: 'E142', description: 'Service overdue — 12 hrs past interval', severity: 'Medium', timestamp: '12/04/2026 07:00' },
    ],
    batteryCCA: 650, engineHoursTrip: 210,
    numberOfFailedStarts: 5, airFilterPct: 45, fuelFilterPct: 38, oilFilterPct: 32, coolantLevelPct: 90,
    lastServiceDate: '01/02/2026', nextServiceDate: 'OVERDUE',
  },
  {
    id: 'GEN-605', site: 'Kisangani Port', address: 'Boulevard du 30 Juin, Port Fluvial, Kisangani',
    controller: 'DSE', controllerModel: 'DSE 8610 MKII',
    engine: 'Perkins 2806C-E18TAG2', alternator: 'Stamford HCI544D', serialNumber: 'PKN-2024-KIS-0605',
    status: 'Running', controllerMode: 'Manual',
    fuelPct: 42, fuelLitres: 504, tankCapacity: 1200,
    consumptionRate: 52, avgConsumptionRate: 48.6, totalFuelUsed: 84200,
    fuelCostPerLitre: 3200, specificFuelConsumption: 235, fuelEfficiency: 4.25,
    lastRefillLitres: 800, lastRefillDate: '10/04/2026',
    runHours: 1732, serviceIntervalHrs: 2000, hoursToService: 268,
    rpm: 1500, oilPressure: 4.4, oilTemp: 96, coolantTemp: 86,
    batteryVoltage: 26.9, chargeAltVoltage: 27.6, exhaustTemp: 420,
    turboBoostPressure: 2.2, intakeAirTemp: 46, engineLoad: 82, crankcasePress: 16, engineStarts: 894,
    phaseL1: runningPhase(238, 380, 85), phaseL2: runningPhase(240, 375, 84), phaseL3: runningPhase(237, 382, 86),
    lineVoltageL1L2: 414, lineVoltageL2L3: 413, lineVoltageL3L1: 415, earthCurrent: 1.1,
    frequency: 50.2, powerKW: 255, ratedKW: 350, powerKVA: 278, powerKVAR: 72, powerFactor: 0.91,
    totalEnergyKWh: 441600, totalRunEnergyKVAh: 485200,
    mains: { available: false, voltageL1: 0, voltageL2: 0, voltageL3: 0, frequency: 0 },
    engineState: 'Running', generatorState: 'On Load', mainsStateValue: 'Not Available',
    leds: { stop: false, auto: false, manual: true, test: false, genAvailable: true, genBreaker: true, mainsAvailable: false, mainsBreaker: false },
    efficiency: 86, voltage: 414,
    lastSeen: '30 sec ago', lastUpdate: '12/04/2026 14:56:42', since: '12/04/2026 08:00:00',
    lat: 0.5153, lng: 25.1950, alarms: [],
    activeAlarms: [
      { code: 'A008', description: 'Earth fault detected — 1.1A earth current', severity: 'Critical', timestamp: '12/04/2026 11:22' },
    ],
    batteryCCA: 590, engineHoursTrip: 68,
    numberOfFailedStarts: 4, airFilterPct: 62, fuelFilterPct: 55, oilFilterPct: 50, coolantLevelPct: 88,
    lastServiceDate: '05/03/2026', nextServiceDate: '10/06/2026',
  },
  {
    id: 'GEN-710', site: 'Bukavu South', address: 'Avenue Patrice Lumumba, Ibanda, Bukavu',
    controller: 'Datakom', controllerModel: 'DKG-509',
    engine: 'Doosan DP086TA', alternator: 'Stamford UCI274E', serialNumber: 'DSN-2023-BKV-0710',
    status: 'Standby', controllerMode: 'Auto',
    fuelPct: 85, fuelLitres: 680, tankCapacity: 800,
    consumptionRate: 0, avgConsumptionRate: 30.2, totalFuelUsed: 68400,
    fuelCostPerLitre: 3200, specificFuelConsumption: 228, fuelEfficiency: 4.38,
    lastRefillLitres: 500, lastRefillDate: '09/04/2026',
    runHours: 2264, serviceIntervalHrs: 2500, hoursToService: 236,
    rpm: 0, oilPressure: 4.0, oilTemp: 30, coolantTemp: 28,
    batteryVoltage: 26.4, chargeAltVoltage: 0, exhaustTemp: 36,
    turboBoostPressure: 0, intakeAirTemp: 32, engineLoad: 0, crankcasePress: 0, engineStarts: 1340,
    phaseL1: offPhase, phaseL2: offPhase, phaseL3: offPhase,
    lineVoltageL1L2: 0, lineVoltageL2L3: 0, lineVoltageL3L1: 0, earthCurrent: 0,
    frequency: 0, powerKW: 0, ratedKW: 220, powerKVA: 0, powerKVAR: 0, powerFactor: 0,
    totalEnergyKWh: 224800, totalRunEnergyKVAh: 248600,
    mains: { available: true, voltageL1: 234, voltageL2: 236, voltageL3: 233, frequency: 49.8 },
    engineState: 'Stopped', generatorState: 'Not Available', mainsStateValue: 'Available',
    leds: { stop: false, auto: true, manual: false, test: false, genAvailable: false, genBreaker: false, mainsAvailable: true, mainsBreaker: true },
    efficiency: 0, voltage: 0,
    lastSeen: '3 min ago', lastUpdate: '12/04/2026 14:52:18', since: '11/04/2026 22:15:00',
    lat: -2.5083, lng: 28.8608, alarms: [],
    activeAlarms: [], batteryCCA: 560, engineHoursTrip: 0,
    numberOfFailedStarts: 0, airFilterPct: 90, fuelFilterPct: 85, oilFilterPct: 80, coolantLevelPct: 96,
    lastServiceDate: '15/02/2026', nextServiceDate: '01/06/2026',
  },
  {
    id: 'GEN-818', site: 'Matadi Port', address: 'Avenue des Poids Lourds, Matadi',
    controller: 'ComAp', controllerModel: 'InteliLite AMF 25',
    engine: 'Mitsubishi S6R2-PTA', alternator: 'Mecc Alte ECO40-1L', serialNumber: 'MIT-2024-MAT-0818',
    status: 'Running', controllerMode: 'Auto',
    fuelPct: 34, fuelLitres: 408, tankCapacity: 1200,
    consumptionRate: 45, avgConsumptionRate: 42.1, totalFuelUsed: 112800,
    fuelCostPerLitre: 3200, specificFuelConsumption: 242, fuelEfficiency: 4.13,
    lastRefillLitres: 600, lastRefillDate: '09/04/2026',
    runHours: 2680, serviceIntervalHrs: 3000, hoursToService: 320,
    rpm: 1500, oilPressure: 4.3, oilTemp: 98, coolantTemp: 88,
    batteryVoltage: 26.6, chargeAltVoltage: 27.4, exhaustTemp: 445,
    turboBoostPressure: 1.9, intakeAirTemp: 48, engineLoad: 85, crankcasePress: 15, engineStarts: 1580,
    phaseL1: runningPhase(236, 340, 76), phaseL2: runningPhase(238, 335, 74), phaseL3: runningPhase(235, 342, 77),
    lineVoltageL1L2: 410, lineVoltageL2L3: 409, lineVoltageL3L1: 411, earthCurrent: 0.9,
    frequency: 49.9, powerKW: 227, ratedKW: 300, powerKVA: 248, powerKVAR: 65, powerFactor: 0.90,
    totalEnergyKWh: 538200, totalRunEnergyKVAh: 598000,
    mains: { available: true, voltageL1: 230, voltageL2: 232, voltageL3: 229, frequency: 49.7 },
    engineState: 'Running', generatorState: 'On Load', mainsStateValue: 'Available',
    leds: { stop: false, auto: true, manual: false, test: false, genAvailable: true, genBreaker: true, mainsAvailable: true, mainsBreaker: false },
    efficiency: 85, voltage: 410,
    lastSeen: '1 min ago', lastUpdate: '12/04/2026 14:55:58', since: '12/04/2026 04:45:00',
    lat: -5.8167, lng: 13.4500, alarms: [],
    activeAlarms: [
      { code: 'W012', description: 'Low fuel warning — 34% remaining', severity: 'High', timestamp: '12/04/2026 06:30' },
      { code: 'W015', description: 'High exhaust temperature — 445°C', severity: 'High', timestamp: '12/04/2026 05:15' },
    ],
    batteryCCA: 570, engineHoursTrip: 118,
    numberOfFailedStarts: 6, airFilterPct: 55, fuelFilterPct: 48, oilFilterPct: 42, coolantLevelPct: 85,
    lastServiceDate: '10/02/2026', nextServiceDate: '15/05/2026',
  },
  {
    id: 'GEN-921', site: 'Kananga Hub', address: 'Avenue de la Paix, Kananga',
    controller: 'DSE', controllerModel: 'DSE 7310 MKII',
    engine: 'FG Wilson P150-5', alternator: 'Stamford UCI224G', serialNumber: 'FGW-2023-KAN-0921',
    status: 'Running', controllerMode: 'Test',
    fuelPct: 62, fuelLitres: 496, tankCapacity: 800,
    consumptionRate: 22, avgConsumptionRate: 20.8, totalFuelUsed: 38200,
    fuelCostPerLitre: 3200, specificFuelConsumption: 205, fuelEfficiency: 4.88,
    lastRefillLitres: 400, lastRefillDate: '11/04/2026',
    runHours: 1560, serviceIntervalHrs: 2000, hoursToService: 440,
    rpm: 1500, oilPressure: 4.9, oilTemp: 82, coolantTemp: 76,
    batteryVoltage: 27.6, chargeAltVoltage: 28.0, exhaustTemp: 340,
    turboBoostPressure: 1.4, intakeAirTemp: 38, engineLoad: 55, crankcasePress: 8, engineStarts: 720,
    phaseL1: runningPhase(240, 160, 36), phaseL2: runningPhase(238, 158, 35), phaseL3: runningPhase(241, 162, 37),
    lineVoltageL1L2: 418, lineVoltageL2L3: 416, lineVoltageL3L1: 419, earthCurrent: 0.3,
    frequency: 50.1, powerKW: 108, ratedKW: 150, powerKVA: 117, powerKVAR: 30, powerFactor: 0.93,
    totalEnergyKWh: 168400, totalRunEnergyKVAh: 181200,
    mains: { available: true, voltageL1: 237, voltageL2: 239, voltageL3: 236, frequency: 50.1 },
    engineState: 'Running', generatorState: 'On Load', mainsStateValue: 'Available',
    leds: { stop: false, auto: false, manual: false, test: true, genAvailable: true, genBreaker: true, mainsAvailable: true, mainsBreaker: false },
    efficiency: 92, voltage: 418,
    lastSeen: '45 sec ago', lastUpdate: '12/04/2026 14:56:55', since: '12/04/2026 10:00:00',
    lat: -5.8962, lng: 22.4166, alarms: [],
    activeAlarms: [], batteryCCA: 610, engineHoursTrip: 48,
    numberOfFailedStarts: 1, airFilterPct: 85, fuelFilterPct: 78, oilFilterPct: 72, coolantLevelPct: 95,
    lastServiceDate: '01/03/2026', nextServiceDate: '01/07/2026',
  },
  {
    id: 'GEN-1033', site: 'Likasi Smelter', address: 'Route de Kambove, Zone Industrielle, Likasi',
    controller: 'Datakom', controllerModel: 'DKG-709',
    engine: 'Baudouin 6M21G440/5', alternator: 'Stamford HCI434F', serialNumber: 'BDN-2024-LIK-1033',
    status: 'Standby', controllerMode: 'Auto',
    fuelPct: 78, fuelLitres: 624, tankCapacity: 800,
    consumptionRate: 0, avgConsumptionRate: 35.6, totalFuelUsed: 42100,
    fuelCostPerLitre: 3200, specificFuelConsumption: 220, fuelEfficiency: 4.55,
    lastRefillLitres: 450, lastRefillDate: '10/04/2026',
    runHours: 1184, serviceIntervalHrs: 1500, hoursToService: 316,
    rpm: 0, oilPressure: 4.5, oilTemp: 28, coolantTemp: 26,
    batteryVoltage: 27.0, chargeAltVoltage: 0, exhaustTemp: 32,
    turboBoostPressure: 0, intakeAirTemp: 30, engineLoad: 0, crankcasePress: 0, engineStarts: 628,
    phaseL1: offPhase, phaseL2: offPhase, phaseL3: offPhase,
    lineVoltageL1L2: 0, lineVoltageL2L3: 0, lineVoltageL3L1: 0, earthCurrent: 0,
    frequency: 0, powerKW: 0, ratedKW: 400, powerKVA: 0, powerKVAR: 0, powerFactor: 0,
    totalEnergyKWh: 310200, totalRunEnergyKVAh: 341800,
    mains: { available: true, voltageL1: 240, voltageL2: 238, voltageL3: 241, frequency: 50.0 },
    engineState: 'Stopped', generatorState: 'Not Available', mainsStateValue: 'Available',
    leds: { stop: false, auto: true, manual: false, test: false, genAvailable: false, genBreaker: false, mainsAvailable: true, mainsBreaker: true },
    efficiency: 0, voltage: 0,
    lastSeen: '4 min ago', lastUpdate: '12/04/2026 14:51:30', since: '11/04/2026 16:00:00',
    lat: -10.9833, lng: 26.7333, alarms: [],
    activeAlarms: [], batteryCCA: 640, engineHoursTrip: 0,
    numberOfFailedStarts: 0, airFilterPct: 92, fuelFilterPct: 88, oilFilterPct: 84, coolantLevelPct: 98,
    lastServiceDate: '20/03/2026', nextServiceDate: '01/06/2026',
  },
];

export const alarms: Alarm[] = [
  { id: 'a1', name: 'Service due', unitId: 'GEN-309', severity: 'Medium', timestamp: '09:14 today', status: 'Active' },
  { id: 'a2', name: 'High coolant temp', unitId: 'GEN-101', severity: 'High', timestamp: 'Cleared 03:42', status: 'Cleared' },
  { id: 'a3', name: 'Low fuel warning', unitId: 'GEN-818', severity: 'High', timestamp: '06:30 today', status: 'Active' },
  { id: 'a4', name: 'Battery voltage low', unitId: 'GEN-204', severity: 'Info', timestamp: '18:30 yesterday', status: 'Info' },
  { id: 'a5', name: 'Emergency stop test', unitId: 'GEN-309', severity: 'Info', timestamp: '14:00 yesterday', status: 'Info' },
  { id: 'a6', name: 'Service overdue', unitId: 'GEN-503', severity: 'Medium', timestamp: '07:00 today', status: 'Active' },
  { id: 'a7', name: 'High exhaust temp', unitId: 'GEN-818', severity: 'High', timestamp: '05:15 today', status: 'Active' },
  { id: 'a8', name: 'Earth fault detected', unitId: 'GEN-605', severity: 'Critical', timestamp: '11:22 today', status: 'Active' },
  { id: 'a9', name: 'Fuel theft suspected', unitId: 'GEN-412', severity: 'Critical', timestamp: '02:45 today', status: 'Active' },
  { id: 'a10', name: 'Low oil pressure', unitId: 'GEN-710', severity: 'Low', timestamp: 'Cleared 20:10', status: 'Cleared' },
];

export const fuelTheftEvents: FuelTheftEvent[] = [
  { id: 'ft1', unitId: 'GEN-412', timestamp: '12/04/2026 02:45', expectedLevel: 62, actualLevel: 41, discrepancyLitres: 168, severity: 'Critical', status: 'Active' },
  { id: 'ft2', unitId: 'GEN-101', timestamp: '08/04/2026 23:10', expectedLevel: 75, actualLevel: 68, discrepancyLitres: 70, severity: 'Medium', status: 'Investigated' },
  { id: 'ft3', unitId: 'GEN-818', timestamp: '10/04/2026 03:20', expectedLevel: 58, actualLevel: 34, discrepancyLitres: 288, severity: 'Critical', status: 'Active' },
  { id: 'ft4', unitId: 'GEN-605', timestamp: '05/04/2026 01:15', expectedLevel: 80, actualLevel: 72, discrepancyLitres: 96, severity: 'High', status: 'Cleared' },
  { id: 'ft5', unitId: 'GEN-503', timestamp: '11/04/2026 04:30', expectedLevel: 85, actualLevel: 73, discrepancyLitres: 144, severity: 'High', status: 'Active' },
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

export const DSE_CONTROL_KEYS = {
  STOP: { key: 35700, label: 'Stop Mode', desc: 'Stop engine, transfer to mains' },
  AUTO: { key: 35701, label: 'Auto Mode', desc: 'Auto start on mains failure' },
  MANUAL: { key: 35702, label: 'Manual Mode', desc: 'Manual control' },
  TEST_ON_LOAD: { key: 35703, label: 'Test on Load', desc: 'Test with load transfer' },
  START_ENGINE: { key: 35705, label: 'Start Engine', desc: 'Start if in manual/test mode' },
  MUTE_ALARM: { key: 35706, label: 'Mute Alarm', desc: 'Silence audible alarm' },
  RESET_ALARMS: { key: 35707, label: 'Reset Alarms', desc: 'Clear alarm conditions' },
  TRANSFER_GEN: { key: 35708, label: 'Transfer to Gen', desc: 'Close generator breaker' },
  TRANSFER_MAINS: { key: 35709, label: 'Transfer to Mains', desc: 'Close mains breaker' },
  OPEN_GEN_BREAKER: { key: 35710, label: 'Open Gen Breaker', desc: 'Open generator breaker' },
  OPEN_MAINS_BREAKER: { key: 35711, label: 'Open Mains Breaker', desc: 'Open mains breaker' },
  CLOSE_GEN_BREAKER: { key: 35712, label: 'Close Gen Breaker', desc: 'Close generator breaker' },
  CLOSE_MAINS_BREAKER: { key: 35713, label: 'Close Mains Breaker', desc: 'Close mains breaker' },
} as const;
