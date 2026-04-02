import { useState, useEffect, useCallback } from 'react';
import { gensets as baseGensets, GensetUnit } from '@/data/gensets';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const jitter = (base: number, range: number) => base + (Math.random() - 0.5) * 2 * range;

function simulateUnit(u: GensetUnit): GensetUnit {
  const isOff = u.status === 'Standby' || u.status === 'Service';
  if (isOff) return { ...u }; // no fluctuation for offline units

  return {
    ...u,
    rpm: clamp(Math.round(jitter(u.rpm, 8)), 1480, 1520),
    frequency: clamp(parseFloat(jitter(u.frequency, 0.15).toFixed(1)), 49.5, 50.5),
    voltage: clamp(Math.round(jitter(u.voltage, 3)), 405, 425),
    powerKW: clamp(Math.round(jitter(u.powerKW, 5)), 100, u.ratedKW),
    oilPressure: clamp(parseFloat(jitter(u.oilPressure, 0.15).toFixed(1)), 3.5, 6.0),
    coolantTemp: clamp(Math.round(jitter(u.coolantTemp, 1.5)), 70, 95),
    exhaustTemp: clamp(Math.round(jitter(u.exhaustTemp, 8)), 300, 480),
    batteryVoltage: clamp(parseFloat(jitter(u.batteryVoltage, 0.2).toFixed(1)), 24, 30),
    powerFactor: clamp(parseFloat(jitter(u.powerFactor, 0.015).toFixed(2)), 0.85, 0.99),
    efficiency: clamp(Math.round(jitter(u.efficiency, 1)), 80, 98),
    fuelPct: clamp(parseFloat((u.fuelPct - Math.random() * 0.05).toFixed(1)), 5, 100),
    fuelLitres: clamp(Math.round(u.fuelLitres - Math.random() * 0.5), 50, u.tankCapacity),
    consumptionRate: clamp(parseFloat(jitter(u.consumptionRate, 1.5).toFixed(1)), 20, 60),
  };
}

export function useSimulatedGensets(intervalMs = 3000) {
  const [units, setUnits] = useState<GensetUnit[]>(baseGensets);

  const tick = useCallback(() => {
    setUnits(prev => prev.map(simulateUnit));
  }, []);

  useEffect(() => {
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [tick, intervalMs]);

  return units;
}
