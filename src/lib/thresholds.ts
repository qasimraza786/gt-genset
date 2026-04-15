// Threshold color logic used across all KPI displays

export const getCoolantColor = (temp: number): string => {
  if (temp === 0) return 'hsl(var(--muted-foreground))';
  if (temp > 95) return 'hsl(var(--destructive))';
  if (temp >= 85) return 'hsl(var(--warning))';
  return 'hsl(var(--primary))';
};

export const getOilPressureColor = (kpa: number): string => {
  if (kpa === 0) return 'hsl(var(--muted-foreground))';
  // Convert bar to kPa for thresholds (1 bar = 100 kPa)
  const kpaVal = kpa * 100;
  if (kpaVal > 300) return 'hsl(var(--primary))';
  if (kpaVal >= 200) return 'hsl(var(--warning))';
  return 'hsl(var(--destructive))';
};

export const getLoadColor = (pct: number): string => {
  if (pct === 0) return 'hsl(var(--muted-foreground))';
  if (pct >= 60 && pct <= 80) return 'hsl(var(--primary))';
  if ((pct >= 40 && pct < 60) || (pct > 80 && pct <= 90)) return 'hsl(var(--warning))';
  return 'hsl(var(--destructive))';
};

export const getFuelColor = (pct: number): string => {
  if (pct > 40) return 'hsl(var(--primary))';
  if (pct >= 15) return 'hsl(var(--warning))';
  return 'hsl(var(--destructive))';
};

export const getFrequencyColor = (hz: number): string => {
  if (hz === 0) return 'hsl(var(--muted-foreground))';
  if (hz >= 49.5 && hz <= 50.5) return 'hsl(var(--primary))';
  return 'hsl(var(--warning))';
};

export const getPhaseImbalanceColor = (v1: number, v2: number, v3: number): string => {
  if (v1 === 0 && v2 === 0 && v3 === 0) return 'hsl(var(--muted-foreground))';
  const avg = (v1 + v2 + v3) / 3;
  if (avg === 0) return 'hsl(var(--muted-foreground))';
  const maxDev = Math.max(Math.abs(v1 - avg), Math.abs(v2 - avg), Math.abs(v3 - avg));
  const imbalance = (maxDev / avg) * 100;
  if (imbalance > 20) return 'hsl(var(--destructive))';
  if (imbalance > 10) return 'hsl(var(--warning))';
  return 'hsl(var(--primary))';
};

export const getFilterColor = (pct: number): string => {
  if (pct > 50) return 'hsl(var(--primary))';
  if (pct > 25) return 'hsl(var(--warning))';
  return 'hsl(var(--destructive))';
};

export const getPfColor = (pf: number): string => {
  if (pf === 0) return 'hsl(var(--muted-foreground))';
  if (pf >= 0.9) return 'hsl(var(--primary))';
  if (pf >= 0.8) return 'hsl(var(--warning))';
  return 'hsl(var(--destructive))';
};
