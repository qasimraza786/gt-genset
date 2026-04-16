// Controller Profile abstraction — maps logical commands to Modbus register writes per controller brand

export type ControllerBrand = 'DSE' | 'ComAP' | 'DATAKOM';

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
  faultReset: number;
  hornReset: number;
}

export interface ControllerProfile {
  id: string;
  brand: ControllerBrand;
  model: string;
  registers: {
    mode: { address: number; values: ModeValues };
    command: { address: number; values: CommandValues };
    status: { address: number };
    breakerMCB: { address: number; bit: number };
    breakerGCB: { address: number; bit: number };
    coolantTemp: RegisterDef;
    oilPressure: RegisterDef;
    batteryVoltage: RegisterDef;
    fuelLevel: RegisterDef;
    rpm: RegisterDef;
    engineHours: RegisterDef;
    activeAlarms: { address: number; length: number };
  };
  notes: string;
}

export const defaultProfiles: ControllerProfile[] = [
  {
    id: 'dse-7320',
    brand: 'DSE',
    model: 'DSE 7320 MKII',
    registers: {
      mode: { address: 4104, values: { stop: 35700, manual: 35702, auto: 35701, test: 35703 } },
      command: { address: 4105, values: { start: 35705, stop: 35700, faultReset: 35708, hornReset: 35706 } },
      status: { address: 4096 },
      breakerMCB: { address: 4099, bit: 0 },
      breakerGCB: { address: 4099, bit: 1 },
      coolantTemp: { address: 4100, scale: 1 },
      oilPressure: { address: 4101, scale: 1 },
      batteryVoltage: { address: 4102, scale: 10 },
      fuelLevel: { address: 4103, scale: 1 },
      rpm: { address: 4106, scale: 1 },
      engineHours: { address: 4107, scale: 1 },
      activeAlarms: { address: 4200, length: 8 },
    },
    notes: 'Some DSE models require mode=STOP before start command accepted. Fault reset writes reg 4105 value 35708.',
  },
  {
    id: 'comap-intelilite',
    brand: 'ComAP',
    model: 'InteliLite NT MRS 16',
    registers: {
      mode: { address: 8793, values: { stop: 0, manual: 1, auto: 2, test: 3 } },
      command: { address: 8794, values: { start: 1, stop: 2, faultReset: 3, hornReset: 4 } },
      status: { address: 8792 },
      breakerMCB: { address: 8800, bit: 0 },
      breakerGCB: { address: 8800, bit: 1 },
      coolantTemp: { address: 8810, scale: 1 },
      oilPressure: { address: 8811, scale: 1 },
      batteryVoltage: { address: 8812, scale: 10 },
      fuelLevel: { address: 8813, scale: 1 },
      rpm: { address: 8814, scale: 1 },
      engineHours: { address: 8815, scale: 1 },
      activeAlarms: { address: 8900, length: 8 },
    },
    notes: 'Command register is single-shot — write value, controller auto-clears. Read "Controller State" reg for status.',
  },
  {
    id: 'datakom-d500',
    brand: 'DATAKOM',
    model: 'DKG-509 / D-500',
    registers: {
      mode: { address: 1075, values: { stop: 0, manual: 1, auto: 2, test: 3 } },
      command: { address: 1076, values: { start: 1, stop: 2, faultReset: 4, hornReset: 8 } },
      status: { address: 1074 },
      breakerMCB: { address: 1080, bit: 0 },
      breakerGCB: { address: 1080, bit: 1 },
      coolantTemp: { address: 1100, scale: 1 },
      oilPressure: { address: 1101, scale: 1 },
      batteryVoltage: { address: 1102, scale: 10 },
      fuelLevel: { address: 1103, scale: 1 },
      rpm: { address: 1104, scale: 1 },
      engineHours: { address: 1105, scale: 1 },
      activeAlarms: { address: 1200, length: 8 },
    },
    notes: 'Register 1076 is bit-addressed — use bit manipulation (set bit 0 for start, bit 1 for stop). Read-back for confirm.',
  },
];

export function getProfileForBrand(brand: string): ControllerProfile | undefined {
  const b = brand.toUpperCase();
  if (b.includes('DSE')) return defaultProfiles[0];
  if (b.includes('COMAP') || b.includes('COMAP')) return defaultProfiles[1];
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
