import { useState, useEffect } from 'react';
import { Zap, Gauge, Fuel, Thermometer, Activity, Settings, Clock, Battery, Wind, Droplets, PlugZap, Radio, GripVertical, X, Plus } from 'lucide-react';
import { GensetUnit } from '@/data/gensets';

interface KpiDef {
  key: string;
  label: string;
  getValue: (u: GensetUnit) => string;
  getMax: () => number;
  icon: any;
  getColor: (u: GensetUnit) => string;
}

const ALL_KPIS: KpiDef[] = [
  { key: 'power', label: 'Power Output', getValue: u => `${u.powerKW} kW`, getMax: () => 500, icon: Zap, getColor: () => 'hsl(var(--primary))' },
  { key: 'load', label: 'Engine Load', getValue: u => `${u.engineLoad}%`, getMax: () => 100, icon: Gauge, getColor: u => u.engineLoad > 85 ? 'hsl(var(--destructive))' : u.engineLoad > 70 ? 'hsl(var(--warning))' : 'hsl(var(--primary))' },
  { key: 'fuel', label: 'Fuel Level', getValue: u => `${u.fuelPct}%`, getMax: () => 100, icon: Fuel, getColor: u => u.fuelPct < 25 ? 'hsl(var(--destructive))' : u.fuelPct < 50 ? 'hsl(var(--warning))' : 'hsl(var(--primary))' },
  { key: 'coolant', label: 'Coolant Temp', getValue: u => `${u.coolantTemp}°C`, getMax: () => 110, icon: Thermometer, getColor: u => u.coolantTemp > 95 ? 'hsl(var(--destructive))' : u.coolantTemp > 85 ? 'hsl(var(--warning))' : 'hsl(var(--primary))' },
  { key: 'oil', label: 'Oil Pressure', getValue: u => `${u.oilPressure} bar`, getMax: () => 6, icon: Activity, getColor: u => u.oilPressure < 2 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))' },
  { key: 'rpm', label: 'RPM', getValue: u => `${u.rpm}`, getMax: () => 1800, icon: Settings, getColor: u => Math.abs(u.rpm - 1500) > 50 ? 'hsl(var(--warning))' : 'hsl(var(--primary))' },
  { key: 'voltage', label: 'Voltage', getValue: u => `${u.voltage}V`, getMax: () => 440, icon: Zap, getColor: u => u.voltage < 370 || u.voltage > 420 ? 'hsl(var(--warning))' : 'hsl(var(--primary))' },
  { key: 'runhours', label: 'Run Hours', getValue: u => u.runHours.toLocaleString(), getMax: () => 10000, icon: Clock, getColor: u => u.runHours > 8000 ? 'hsl(var(--warning))' : 'hsl(var(--primary))' },
  { key: 'frequency', label: 'Frequency', getValue: u => `${u.frequency} Hz`, getMax: () => 55, icon: Radio, getColor: u => Math.abs(u.frequency - 50) > 1 ? 'hsl(var(--warning))' : 'hsl(var(--primary))' },
  { key: 'battery', label: 'Battery', getValue: u => `${u.batteryVoltage}V`, getMax: () => 30, icon: Battery, getColor: u => u.batteryVoltage < 24 ? 'hsl(var(--warning))' : 'hsl(var(--primary))' },
  { key: 'burnrate', label: 'Burn Rate', getValue: u => `${u.consumptionRate} L/hr`, getMax: () => 60, icon: Droplets, getColor: () => 'hsl(var(--info))' },
  { key: 'current', label: 'Current', getValue: u => `${(u as any).current || 0}A`, getMax: () => 600, icon: PlugZap, getColor: () => 'hsl(var(--primary))' },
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
            <div key={k.key} className="card-surface p-2.5 rounded-xl relative group flex flex-col justify-between min-h-[72px]">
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
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground truncate leading-none">{k.label}</span>
              </div>
              <div className="text-[16px] font-bold leading-tight truncate" style={{ color }}>{value}</div>
              <div className="w-full h-1 rounded-full bg-border mt-auto pt-1.5">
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
