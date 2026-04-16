import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { gensets as baseGensets, type GensetUnit } from '@/data/gensets';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const jitter = (base: number, range: number) => base + (Math.random() - 0.5) * 2 * range;

function simulatePhase(p: { voltage: number; current: number; powerKW: number; powerKVA: number; powerKVAR: number; powerFactor: number }, isOff: boolean) {
  if (isOff) return { ...p };
  return {
    voltage: clamp(Math.round(jitter(p.voltage, 2)), 230, 250),
    current: clamp(Math.round(jitter(p.current, 5)), 50, 400),
    powerKW: clamp(Math.round(jitter(p.powerKW, 2)), 20, 120),
    powerKVA: clamp(Math.round(jitter(p.powerKVA, 2)), 25, 130),
    powerKVAR: clamp(Math.round(jitter(p.powerKVAR, 1)), 5, 40),
    powerFactor: clamp(parseFloat(jitter(p.powerFactor, 0.01).toFixed(2)), 0.85, 0.99),
  };
}

function simulateUnit(u: GensetUnit): GensetUnit {
  const isOff = u.status === 'Standby' || u.status === 'Service';
  if (isOff) return { ...u };

  const l1 = simulatePhase(u.phaseL1, isOff);
  const l2 = simulatePhase(u.phaseL2, isOff);
  const l3 = simulatePhase(u.phaseL3, isOff);
  const totalKW = l1.powerKW + l2.powerKW + l3.powerKW;

  return {
    ...u,
    rpm: clamp(Math.round(jitter(u.rpm, 8)), 1480, 1520),
    frequency: clamp(parseFloat(jitter(u.frequency, 0.15).toFixed(1)), 49.5, 50.5),
    voltage: clamp(Math.round(jitter(u.voltage, 3)), 405, 425),
    powerKW: totalKW,
    powerKVA: l1.powerKVA + l2.powerKVA + l3.powerKVA,
    powerKVAR: l1.powerKVAR + l2.powerKVAR + l3.powerKVAR,
    oilPressure: clamp(parseFloat(jitter(u.oilPressure, 0.15).toFixed(1)), 3.5, 6.0),
    coolantTemp: clamp(Math.round(jitter(u.coolantTemp, 1.5)), 70, 95),
    exhaustTemp: clamp(Math.round(jitter(u.exhaustTemp, 8)), 300, 480),
    batteryVoltage: clamp(parseFloat(jitter(u.batteryVoltage, 0.2).toFixed(1)), 24, 30),
    powerFactor: clamp(parseFloat(jitter(u.powerFactor, 0.015).toFixed(2)), 0.85, 0.99),
    efficiency: clamp(Math.round(jitter(u.efficiency, 1)), 80, 98),
    engineLoad: clamp(Math.round(jitter(u.engineLoad, 2)), 40, 100),
    turboBoostPressure: clamp(parseFloat(jitter(u.turboBoostPressure, 0.1).toFixed(1)), 0.8, 2.5),
    intakeAirTemp: clamp(Math.round(jitter(u.intakeAirTemp, 1)), 30, 55),
    oilTemp: clamp(Math.round(jitter(u.oilTemp, 2)), 70, 120),
    chargeAltVoltage: clamp(parseFloat(jitter(u.chargeAltVoltage, 0.3).toFixed(1)), 26, 30),
    earthCurrent: clamp(parseFloat(jitter(u.earthCurrent, 0.1).toFixed(2)), 0, 3),
    fuelPct: clamp(parseFloat((u.fuelPct - Math.random() * 0.05).toFixed(1)), 5, 100),
    fuelLitres: clamp(Math.round(u.fuelLitres - Math.random() * 0.5), 50, u.tankCapacity),
    consumptionRate: clamp(parseFloat(jitter(u.consumptionRate, 1.5).toFixed(1)), 20, 60),
    specificFuelConsumption: clamp(Math.round(jitter(u.specificFuelConsumption, 3)), 190, 260),
    phaseL1: l1,
    phaseL2: l2,
    phaseL3: l3,
    lineVoltageL1L2: clamp(Math.round(jitter(u.lineVoltageL1L2, 3)), 400, 430),
    lineVoltageL2L3: clamp(Math.round(jitter(u.lineVoltageL2L3, 3)), 400, 430),
    lineVoltageL3L1: clamp(Math.round(jitter(u.lineVoltageL3L1, 3)), 400, 430),
    airFilterPct: clamp(parseFloat((u.airFilterPct - Math.random() * 0.02).toFixed(1)), 0, 100),
    fuelFilterPct: clamp(parseFloat((u.fuelFilterPct - Math.random() * 0.02).toFixed(1)), 0, 100),
    oilFilterPct: clamp(parseFloat((u.oilFilterPct - Math.random() * 0.02).toFixed(1)), 0, 100),
    coolantLevelPct: clamp(parseFloat(jitter(u.coolantLevelPct, 0.3).toFixed(1)), 60, 100),
    batteryCCA: clamp(Math.round(jitter(u.batteryCCA, 5)), 400, 700),
    engineHoursTrip: parseFloat((u.engineHoursTrip + 0.001).toFixed(3)),
  };
}

const runningPhase = (v: number, a: number, kw: number) => ({
  voltage: v, current: a, powerKW: kw, powerKVA: Math.round(kw * 1.08),
  powerKVAR: Math.round(kw * 0.28), powerFactor: +(0.88 + Math.random() * 0.07).toFixed(2),
});
const offPhase = { voltage: 0, current: 0, powerKW: 0, powerKVA: 0, powerKVAR: 0, powerFactor: 0 };

interface GensetContextType {
  gensets: GensetUnit[];
  updateGensetStatus: (id: string, status: 'Running' | 'Standby' | 'Service') => void;
}

const GensetContext = createContext<GensetContextType | null>(null);

export function GensetProvider({ children }: { children: ReactNode }) {
  const [units, setUnits] = useState<GensetUnit[]>(baseGensets);

  const tick = useCallback(() => {
    setUnits(prev => prev.map(simulateUnit));
  }, []);

  useEffect(() => {
    const id = setInterval(tick, 3000);
    return () => clearInterval(id);
  }, [tick]);

  const updateGensetStatus = useCallback((gensetId: string, status: 'Running' | 'Standby' | 'Service') => {
    setUnits(prev => prev.map(u => {
      if (u.id !== gensetId) return u;

      if (status === 'Running') {
        // Transition to running: set realistic values
        return {
          ...u,
          status: 'Running',
          engineState: 'Running' as const,
          generatorState: 'On Load' as const,
          rpm: 1500,
          frequency: 50.0,
          voltage: 415,
          powerKW: Math.round(u.ratedKW * 0.7),
          powerKVA: Math.round(u.ratedKW * 0.7 * 1.08),
          powerKVAR: Math.round(u.ratedKW * 0.7 * 0.28),
          powerFactor: 0.92,
          engineLoad: 70,
          efficiency: 90,
          oilPressure: 4.8,
          coolantTemp: 78,
          exhaustTemp: 380,
          consumptionRate: Math.round(u.ratedKW * 0.15),
          phaseL1: runningPhase(239, Math.round(u.ratedKW * 0.7 / 3 * 4.2), Math.round(u.ratedKW * 0.7 / 3)),
          phaseL2: runningPhase(241, Math.round(u.ratedKW * 0.7 / 3 * 4.1), Math.round(u.ratedKW * 0.7 / 3)),
          phaseL3: runningPhase(238, Math.round(u.ratedKW * 0.7 / 3 * 4.3), Math.round(u.ratedKW * 0.7 / 3)),
          lineVoltageL1L2: 415, lineVoltageL2L3: 414, lineVoltageL3L1: 416,
          leds: { ...u.leds, genAvailable: true, genBreaker: true, mainsBreaker: false },
          lastSeen: 'Just now',
        };
      }

      if (status === 'Standby') {
        // Transition to standby: zero out runtime values
        return {
          ...u,
          status: 'Standby',
          engineState: 'Stopped' as const,
          generatorState: 'Not Available' as const,
          rpm: 0,
          frequency: 0,
          voltage: 0,
          powerKW: 0,
          powerKVA: 0,
          powerKVAR: 0,
          powerFactor: 0,
          engineLoad: 0,
          efficiency: 0,
          exhaustTemp: 40,
          consumptionRate: 0,
          phaseL1: offPhase,
          phaseL2: offPhase,
          phaseL3: offPhase,
          lineVoltageL1L2: 0, lineVoltageL2L3: 0, lineVoltageL3L1: 0,
          leds: { ...u.leds, genAvailable: false, genBreaker: false, mainsBreaker: true },
          lastSeen: 'Just now',
        };
      }

      return { ...u, status };
    }));
  }, []);

  return (
    <GensetContext.Provider value={{ gensets: units, updateGensetStatus }}>
      {children}
    </GensetContext.Provider>
  );
}

export function useGensets() {
  const ctx = useContext(GensetContext);
  if (!ctx) throw new Error('useGensets must be used within GensetProvider');
  return ctx;
}
