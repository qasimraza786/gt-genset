// Controller Profile abstraction — maps logical commands to Modbus register writes per controller brand

export type ControllerBrand = 'DSE' | 'ComAP' | 'DATAKOM';
export type CommandStyle = 'single_write' | 'bit_set';

export interface RegisterDef {
  address: number;
  scale?: number;
  bit?: number;
  length?: number;
}

export interface ModeValues {
  stop: number;
  manual: number;
  auto: number;
  test: number;
}

export interface CommandValues {
  start: number;
  stop: number;
  startOnLoad: number;
  faultReset: number;
  hornReset: number;
  returnToMains?: number;
}

export interface ControllerProfile {
  id: string;
  brand: ControllerBrand;
  model: string;
  registers: {
    mode: { address: number; values: ModeValues };
    command: { address: number; values: CommandValues; commandStyle: CommandStyle };
    status: { address: number; length?: number };
    mainsStatus: RegisterDef;
    genStatus: RegisterDef;
    mcbAux: RegisterDef;
    gcbAux: RegisterDef;
    coolantTemp: RegisterDef;
    oilPressure: RegisterDef;
    batteryVoltage: RegisterDef;
    fuelLevel: RegisterDef;
    rpm: RegisterDef;
    engineHours: RegisterDef;
    frequency: RegisterDef;
    voltageL1: RegisterDef;
    voltageL2: RegisterDef;
    voltageL3: RegisterDef;
    currentL1: RegisterDef;
    currentL2: RegisterDef;
    currentL3: RegisterDef;
    activeAlarms: { address: number; length: number };
  };
  returnDelay: number; // seconds
  notes: string;
}

export const defaultProfiles: ControllerProfile[] = [
  {
    id: 'dse-7320',
    brand: 'DSE',
    model: 'DSE 7320 MKII',
    registers: {
      mode: { address: 4104, values: { stop: 0, manual: 1, auto: 2, test: 3 } },
      command: { address: 4105, commandStyle: 'single_write', values: { start: 35701, startOnLoad: 35703, stop: 35700, faultReset: 35708, hornReset: 35705 } },
      status: { address: 4096, length: 2 },
      mainsStatus: { address: 772, bit: 0 },
      genStatus: { address: 772, bit: 1 },
      mcbAux: { address: 774, bit: 0 },
      gcbAux: { address: 774, bit: 1 },
      coolantTemp: { address: 4100, scale: 1 },
      oilPressure: { address: 4101, scale: 1 },
      batteryVoltage: { address: 4102, scale: 10 },
      fuelLevel: { address: 4103, scale: 1 },
      rpm: { address: 4106, scale: 1 },
      engineHours: { address: 4107, scale: 1 },
      frequency: { address: 4108, scale: 10 },
      voltageL1: { address: 4110, scale: 1 },
      voltageL2: { address: 4111, scale: 1 },
      voltageL3: { address: 4112, scale: 1 },
      currentL1: { address: 4113, scale: 10 },
      currentL2: { address: 4114, scale: 10 },
      currentL3: { address: 4115, scale: 10 },
      activeAlarms: { address: 4200, length: 8 },
    },
    returnDelay: 20,
    notes: 'Some DSE models require mode=STOP before start command accepted. Fault reset writes reg 4105 value 35708.',
  },
  {
    id: 'comap-intelilite',
    brand: 'ComAP',
    model: 'InteliLite NT MRS 16',
    registers: {
      mode: { address: 8793, values: { stop: 0, manual: 1, auto: 2, test: 3 } },
      command: { address: 8794, commandStyle: 'single_write', values: { start: 1, stop: 2, startOnLoad: 6, faultReset: 3, hornReset: 4, returnToMains: 5 } },
      status: { address: 8792, length: 2 },
      mainsStatus: { address: 8800, bit: 2 },
      genStatus: { address: 8800, bit: 3 },
      mcbAux: { address: 8801, bit: 0 },
      gcbAux: { address: 8801, bit: 1 },
      coolantTemp: { address: 8810, scale: 1 },
      oilPressure: { address: 8811, scale: 1 },
      batteryVoltage: { address: 8812, scale: 10 },
      fuelLevel: { address: 8813, scale: 1 },
      rpm: { address: 8814, scale: 1 },
      engineHours: { address: 8815, scale: 1 },
      frequency: { address: 8816, scale: 10 },
      voltageL1: { address: 8820, scale: 1 },
      voltageL2: { address: 8821, scale: 1 },
      voltageL3: { address: 8822, scale: 1 },
      currentL1: { address: 8823, scale: 10 },
      currentL2: { address: 8824, scale: 10 },
      currentL3: { address: 8825, scale: 10 },
      activeAlarms: { address: 8900, length: 8 },
    },
    returnDelay: 20,
    notes: 'Command register is single-shot — write value, controller auto-clears. Read "Controller State" reg for status. testOnLoad=6, testOffLoad=7.',
  },
  {
    id: 'datakom-d500',
    brand: 'DATAKOM',
    model: 'DKG-509 / D-500',
    registers: {
      mode: { address: 1075, values: { stop: 0, manual: 1, auto: 2, test: 3 } },
      command: { address: 1076, commandStyle: 'bit_set', values: { start: 1, stop: 2, startOnLoad: 9, faultReset: 4, hornReset: 16, returnToMains: 16 } },
      status: { address: 1074, length: 2 },
      mainsStatus: { address: 1080, bit: 2 },
      genStatus: { address: 1080, bit: 3 },
      mcbAux: { address: 1082, bit: 0 },
      gcbAux: { address: 1082, bit: 1 },
      coolantTemp: { address: 1100, scale: 1 },
      oilPressure: { address: 1101, scale: 1 },
      batteryVoltage: { address: 1102, scale: 10 },
      fuelLevel: { address: 1103, scale: 1 },
      rpm: { address: 1104, scale: 1 },
      engineHours: { address: 1105, scale: 1 },
      frequency: { address: 1106, scale: 10 },
      voltageL1: { address: 1110, scale: 1 },
      voltageL2: { address: 1111, scale: 1 },
      voltageL3: { address: 1112, scale: 1 },
      currentL1: { address: 1113, scale: 10 },
      currentL2: { address: 1114, scale: 10 },
      currentL3: { address: 1115, scale: 10 },
      activeAlarms: { address: 1200, length: 8 },
    },
    returnDelay: 25,
    notes: 'Register 1076 is bit-addressed — startOnLoad = bit0+bit3 (value 9). Read-back for confirm.',
  },
];

export function getProfileForBrand(brand: string): ControllerProfile | undefined {
  const b = brand.toUpperCase();
  if (b.includes('DSE')) return defaultProfiles[0];
  if (b.includes('COMAP') || b.includes('INTELILITE')) return defaultProfiles[1];
  if (b.includes('DATAKOM') || b.includes('DKG')) return defaultProfiles[2];
  return defaultProfiles[0];
}

export function getProfileBadgeColor(brand: ControllerBrand): string {
  switch (brand) {
    case 'DSE': return 'bg-primary/15 text-primary border-primary/20';
    case 'ComAP': return 'bg-info/15 text-info border-info/20';
    case 'DATAKOM': return 'bg-warning/15 text-warning border-warning/20';
  }
}

// Logical command types the platform supports
export type LogicalCommand =
  | 'START'           // engine only, no load transfer
  | 'START_ON_LOAD'   // engine + transfer to genset
  | 'STOP'            // cool-down + stop
  | 'RETURN_TO_MAINS' // transfer load back to mains
  | 'FAULT_RESET'
  | 'HORN_RESET'
  | 'EMERGENCY_STOP'  // immediate, skip cool-down
  | 'MODE_CHANGE';

export type MainsStatus = 'OK' | 'FAILED' | 'RETURNING' | 'STABLE';
export type EngineStatus = 'STOPPED' | 'CRANKING' | 'RUNNING' | 'COOLING';
export type BreakerState = 'OPEN' | 'CLOSED' | 'FAULT';
export type LoadSource = 'MAINS' | 'GENSET' | 'NONE';

export interface TransferEvent {
  id: string;
  timestamp: string;
  eventType: string;
  triggeredBy: 'auto' | 'manual' | 'platform';
  userId?: string;
  durationMs?: number;
  successful?: boolean;
}

export const TRANSFER_EVENT_TYPES = [
  'MAINS_FAILED', 'MAINS_RETURNED', 'MAINS_STABLE',
  'GEN_CRANKING', 'GEN_RUNNING', 'GEN_STOPPED', 'GEN_COOLING',
  'LOAD_TO_GENSET', 'LOAD_TO_MAINS',
  'MCB_OPENED', 'MCB_CLOSED', 'GCB_OPENED', 'GCB_CLOSED',
  'INTERLOCK_FAILURE', 'COMMAND_TIMEOUT', 'COMMS_LOST',
] as const;
