import { useState, useEffect, useCallback } from 'react';
import { GensetUnit, gensets as initialGensets } from '@/data/gensets';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const jitter = (base: number, range: number) => base + (Math.random() - 0.5) * 2 * range;

export const useRealtimeGensets = (intervalMs = 4000) => {
  const [units, setUnits] = useState<GensetUnit[]>(initialGensets);
  const [lastUpdate, setLastUpdate] = useState(Date.now());

  const tick = useCallback(() => {
    setUnits(prev =>
      prev.map(u => {
        if (u.status !== 'Running') return u;
        const consumedSinceLastTick = u.consumptionRate * (intervalMs / 3600000);
        const newLitres = clamp(u.fuelLitres - consumedSinceLastTick, 0, u.tankCapacity);
        const newPct = Math.round((newLitres / u.tankCapacity) * 100);
        return {
          ...u,
          rpm: Math.round(jitter(1500, 8)),
          frequency: +jitter(50.0, 0.15).toFixed(1),
          voltage: Math.round(jitter(u.voltage, 3)),
          oilPressure: +jitter(u.oilPressure, 0.15).toFixed(1),
          coolantTemp: Math.round(jitter(u.coolantTemp, 1.5)),
          exhaustTemp: Math.round(jitter(u.exhaustTemp, 8)),
          powerKW: Math.round(jitter(u.powerKW, 4)),
          powerFactor: +clamp(jitter(u.powerFactor, 0.01), 0.85, 0.99).toFixed(2),
          batteryVoltage: +jitter(u.batteryVoltage, 0.15).toFixed(1),
          fuelLitres: Math.round(newLitres),
          fuelPct: newPct,
          efficiency: Math.round(jitter(u.efficiency, 1)),
        };
      })
    );
    setLastUpdate(Date.now());
  }, [intervalMs]);

  useEffect(() => {
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [tick, intervalMs]);

  const secondsAgo = Math.round((Date.now() - lastUpdate) / 1000);
  const liveLabel = secondsAgo < 5 ? 'Live · just now' : `Live · ${secondsAgo}s ago`;

  return { units, liveLabel };
};
