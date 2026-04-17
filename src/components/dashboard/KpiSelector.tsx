import { useState, useEffect } from 'react';
import { Zap, Gauge, Fuel, Thermometer, Activity, Settings, Clock, Battery, Wind, Droplets, PlugZap, Radio, GripVertical, X, Plus, Info } from 'lucide-react';
import { GensetUnit } from '@/data/gensets';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface KpiDef {
  key: string;
  label: string;
  getValue: (u: GensetUnit) => string;
  getMax: () => number;
  icon: any;
  getColor: (u: GensetUnit) => string;
  info: string; // What this KPI means & how it's measured
}

const ALL_KPIS: KpiDef[] = [
  { key: 'power', label: 'Power Output', getValue: u => `${u.powerKW} kW`, getMax: () => 500, icon: Zap, getColor: () => 'hsl(var(--primary))',
    info: 'Active electrical power being delivered by the generator. Measured in kilowatts (kW) from the controller\'s power transducer across all 3 phases. Calculated as V × I × PF × √3 / 1000.' },
  { key: 'load', label: 'Engine Load', getValue: u => `${u.engineLoad}%`, getMax: () => 100, icon: Gauge, getColor: u => u.engineLoad > 85 ? 'hsl(var(--destructive))' : u.engineLoad > 70 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
    info: 'Percentage of rated capacity currently being used. Calculated as (actual kW ÷ rated kW) × 100. Optimal range: 60–80%. Below 30% = oversized unit (wet stacking risk). Above 85% = sustained overload risk.' },
  { key: 'fuel', label: 'Fuel Level', getValue: u => `${u.fuelPct}%`, getMax: () => 100, icon: Fuel, getColor: u => u.fuelPct < 25 ? 'hsl(var(--destructive))' : u.fuelPct < 50 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
    info: 'Current fuel tank level as a percentage of total capacity. Measured via resistive float sensor in the tank, read through Modbus register. Below 15% triggers low-fuel alarm and blocks remote start.' },
  { key: 'coolant', label: 'Coolant Temp', getValue: u => `${u.coolantTemp}°C`, getMax: () => 110, icon: Thermometer, getColor: u => u.coolantTemp > 95 ? 'hsl(var(--destructive))' : u.coolantTemp > 85 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
    info: 'Engine coolant water temperature in °C. Measured by NTC thermistor in the engine block. Normal operating range: 75–90°C. Above 95°C = pre-start check fails. Above 105°C = controller triggers shutdown alarm.' },
  { key: 'oil', label: 'Oil Pressure', getValue: u => `${u.oilPressure} bar`, getMax: () => 6, icon: Activity, getColor: u => u.oilPressure < 2 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))',
    info: 'Engine lubrication oil pressure in bar. Measured by pressure transducer on the engine oil gallery. Normal range: 3.5–6.0 bar at operating RPM. Below 2.0 bar while running = critical alarm. Skipped during pre-start if engine stopped >1 hour.' },
  { key: 'rpm', label: 'RPM', getValue: u => `${u.rpm}`, getMax: () => 1800, icon: Settings, getColor: u => Math.abs(u.rpm - 1500) > 50 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
    info: 'Engine crankshaft speed in revolutions per minute. Read from magnetic pickup sensor on flywheel. Nominal: 1500 RPM (50Hz) or 1800 RPM (60Hz). Used to confirm successful start (>400 RPM within 15s).' },
  { key: 'voltage', label: 'Voltage', getValue: u => `${u.voltage}V`, getMax: () => 440, icon: Zap, getColor: u => u.voltage < 370 || u.voltage > 420 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
    info: 'Average generator output voltage (line-to-line) in volts. Measured across L1-L2, L2-L3, L3-L1 and averaged. Spec range: ±5% of nominal (e.g., 393–437V for 415V rated). Outside range triggers power quality alarm.' },
  { key: 'runhours', label: 'Run Hours', getValue: u => u.runHours.toLocaleString(), getMax: () => 10000, icon: Clock, getColor: u => u.runHours > 8000 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
    info: 'Total accumulated engine running hours since commissioning. Counted by controller when RPM > 0. Used to calculate service intervals (e.g., oil change every 250h, major service every 1000h). Drives maintenance scheduling.' },
  { key: 'frequency', label: 'Frequency', getValue: u => `${u.frequency} Hz`, getMax: () => 55, icon: Radio, getColor: u => Math.abs(u.frequency - 50) > 1 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
    info: 'Electrical output frequency in Hertz. Directly proportional to engine RPM (1500 RPM = 50Hz for 4-pole generator). Green band: 49.5–50.5 Hz. Outside ±0.5 Hz = frequency instability alarm. Critical for sensitive equipment.' },
  { key: 'battery', label: 'Battery', getValue: u => `${u.batteryVoltage}V`, getMax: () => 30, icon: Battery, getColor: u => u.batteryVoltage < 24 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
    info: 'Starter battery DC voltage. Measured at battery terminals by the controller. Expected: 24–30V (24V system). Below 24V = pre-start check fails and cranking may be unreliable. Monitors battery health and charging alternator output.' },
  { key: 'burnrate', label: 'Burn Rate', getValue: u => `${u.consumptionRate} L/hr`, getMax: () => 60, icon: Droplets, getColor: () => 'hsl(var(--info))',
    info: 'Current fuel consumption rate in litres per hour. Calculated from fuel level drop over time or from flow meter (if installed). Used to estimate remaining runtime. Factory spec: typically 0.25–0.30 L/kWh at rated load.' },
  { key: 'current', label: 'Current', getValue: u => `${(u as any).current || 0}A`, getMax: () => 600, icon: PlugZap, getColor: () => 'hsl(var(--primary))',
    info: 'Average generator output current across all 3 phases in amperes. Measured by current transformers (CTs) on each phase conductor. High current relative to rated = high load. Imbalance between phases indicates uneven load distribution.' },
];

const STORAGE_KEY = 'dashboard-selected-kpis';
const DEFAULT_KEYS = ['power', 'load', 'fuel', 'coolant', 'oil', 'rpm', 'voltage', 'runhours'];

interface KpiSelectorProps {
  unit: GensetUnit;
}

const KpiSelector = ({ unit }: KpiSelectorProps) => {
  const [selectedKeys, setSelectedKeys] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_KEYS;
    } catch { return DEFAULT_KEYS; }
  });
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedKeys));
  }, [selectedKeys]);

  const selectedKpis = selectedKeys.map(k => ALL_KPIS.find(kpi => kpi.key === k)).filter(Boolean) as KpiDef[];
  const availableKpis = ALL_KPIS.filter(k => !selectedKeys.includes(k.key));

  const removeKpi = (key: string) => setSelectedKeys(prev => prev.filter(k => k !== key));
  const addKpi = (key: string) => setSelectedKeys(prev => [...prev, key]);
  const resetDefaults = () => setSelectedKeys(DEFAULT_KEYS);

  const cols = selectedKpis.length <= 4 ? 4 : selectedKpis.length <= 6 ? 6 : 8;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setEditing(!editing)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            editing ? 'bg-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary'
          }`}
        >
          <Settings size={11} />
          {editing ? 'Done' : 'Customize KPIs'}
        </button>
        {editing && (
          <button onClick={resetDefaults} className="text-[10px] text-muted-foreground hover:text-foreground transition-colors">
            Reset defaults
          </button>
        )}
      </div>

      {/* Selected KPIs grid */}
      <div className={`grid gap-2`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {selectedKpis.map(k => {
          const value = k.getValue(unit);
          const color = k.getColor(unit);
          const pct = k.getMax() ? Math.min((parseFloat(String(value)) / k.getMax()) * 100, 100) : 0;
          return (
            <Tooltip key={k.key}>
              <TooltipTrigger asChild>
                <div className="card-surface p-2.5 rounded-xl relative group flex flex-col justify-between min-h-[72px] cursor-help">
                  {editing && (
                    <button
                      onClick={() => removeKpi(k.key)}
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    >
                      <X size={10} />
                    </button>
                  )}
                  <div className="flex items-center gap-1.5 mb-1 min-h-[16px]">
                    <k.icon size={12} className="shrink-0" style={{ color }} />
                    <span className="text-[9px] uppercase tracking-wider text-muted-foreground truncate leading-none flex-1 opacity-0 group-hover:opacity-100 transition-opacity">{k.label}</span>
                  </div>
                  <div className="text-[16px] font-bold leading-tight truncate" style={{ color }}>{value}</div>
                  <div className="w-full mt-auto pt-1.5">
                    <div className="h-1 rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[280px] text-[11px] leading-relaxed p-3">
                <p className="font-semibold text-foreground mb-1">{k.label}</p>
                <p className="text-muted-foreground">{k.info}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      {/* Add KPI panel */}
      {editing && availableKpis.length > 0 && (
        <div className="flex flex-wrap gap-1.5 p-2.5 rounded-xl border border-dashed border-border bg-secondary/20">
          <span className="text-[9px] text-muted-foreground uppercase tracking-wider mr-2 self-center">Add:</span>
          {availableKpis.map(k => (
            <button
              key={k.key}
              onClick={() => addKpi(k.key)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-card border border-border text-[10px] text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors"
            >
              <Plus size={10} />
              <k.icon size={10} />
              {k.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default KpiSelector;
              <div className="text-[16px] font-bold leading-tight truncate" style={{ color }}>{value}</div>
              <div className="w-full mt-auto pt-1.5">
                <div className="h-1 rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Add KPI panel */}
      {editing && availableKpis.length > 0 && (
        <div className="flex flex-wrap gap-1.5 p-2.5 rounded-xl border border-dashed border-border bg-secondary/20">
          <span className="text-[9px] text-muted-foreground uppercase tracking-wider mr-2 self-center">Add:</span>
          {availableKpis.map(k => (
            <button
              key={k.key}
              onClick={() => addKpi(k.key)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-card border border-border text-[10px] text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors"
            >
              <Plus size={10} />
              <k.icon size={10} />
              {k.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default KpiSelector;
