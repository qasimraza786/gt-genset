import { useState } from 'react';
import { GensetUnit } from '@/data/gensets';
import StatusBadge from './StatusBadge';
import { Calendar, Clock, Zap, Fuel, MapPin, Settings, BarChart3, X, Save, TrendingDown, Droplets, Gauge } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { toast } from 'sonner';

interface GensetListItemProps {
  unit: GensetUnit;
  isActive: boolean;
  onClick: () => void;
  onViewDetails?: () => void;
}

const chartTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 8,
  fontSize: 10,
  color: 'hsl(var(--foreground))',
};

const GensetListItem = ({ unit, isActive, onClick, onViewDetails }: GensetListItemProps) => {
  const isRunning = unit.status === 'Running';
  const [showSettings, setShowSettings] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [editName, setEditName] = useState(unit.id);
  const [editSite, setEditSite] = useState(unit.site);
  const [editAddress, setEditAddress] = useState(unit.address);
  const [editFuelPrice, setEditFuelPrice] = useState(String(unit.fuelCostPerLitre));
  const [editServiceInterval, setEditServiceInterval] = useState(String(unit.serviceIntervalHrs));

  // Generate mini chart data
  const fuelTrendData = Array.from({ length: 12 }, (_, i) => ({
    h: `${i * 2}h`,
    level: Math.max(15, unit.fuelPct - (i * (unit.consumptionRate > 0 ? unit.consumptionRate * 2 / unit.tankCapacity * 100 : 0.5)) + (Math.random() * 5 - 2.5)),
    rate: +(unit.consumptionRate > 0 ? unit.consumptionRate + (Math.random() * 6 - 3) : Math.random() * 3).toFixed(1),
  })).reverse();

  const handleSaveSettings = (e: React.MouseEvent) => {
    e.stopPropagation();
    toast.success(`Settings saved for ${editName}`, {
      description: `Site: ${editSite} · Fuel: CDF ${editFuelPrice}/L · Service: ${editServiceInterval} hrs`,
    });
    setShowSettings(false);
  };

  return (
    <div
      onClick={onClick}
      className={`cursor-pointer transition-all duration-200 border-b border-border last:border-0 ${
        isActive
          ? 'bg-primary/5 border-l-[3px] border-l-primary'
          : 'hover:bg-secondary/30 border-l-[3px] border-l-transparent'
      }`}
    >
      <div className="p-4">
        {/* Header — ID + Engine + icons */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-secondary/60 flex items-center justify-center">
              <Settings size={18} className="text-primary" />
            </div>
            <div>
              <div className="text-[15px] font-bold text-foreground">{unit.id}</div>
              <div className="text-[11px] text-muted-foreground">{unit.engine}</div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); setShowSettings(!showSettings); setShowChart(false); }}
              className={`p-1.5 rounded-md transition-colors ${showSettings ? 'bg-primary/15 text-primary' : 'hover:bg-secondary/50 text-muted-foreground'}`}
              title="Unit Settings"
            >
              <Settings size={14} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setShowChart(!showChart); setShowSettings(false); }}
              className={`p-1.5 rounded-md transition-colors ${showChart ? 'bg-primary/15 text-primary' : 'hover:bg-secondary/50 text-muted-foreground'}`}
              title="Fuel & Performance Charts"
            >
              <BarChart3 size={14} />
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="mb-3 p-3 rounded-lg bg-secondary/30 border border-border space-y-2 animate-in slide-in-from-top-2" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-foreground">Unit Configuration</span>
              <button onClick={(e) => { e.stopPropagation(); setShowSettings(false); }} className="p-1 rounded hover:bg-secondary/50">
                <X size={12} className="text-muted-foreground" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] text-muted-foreground uppercase tracking-wider">Unit Name</label>
                <input value={editName} onChange={e => setEditName(e.target.value)}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-md bg-background border border-border text-[11px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
              </div>
              <div>
                <label className="text-[9px] text-muted-foreground uppercase tracking-wider">Site Name</label>
                <input value={editSite} onChange={e => setEditSite(e.target.value)}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-md bg-background border border-border text-[11px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
              </div>
            </div>
            <div>
              <label className="text-[9px] text-muted-foreground uppercase tracking-wider">Address</label>
              <input value={editAddress} onChange={e => setEditAddress(e.target.value)}
                className="w-full mt-0.5 px-2 py-1.5 rounded-md bg-background border border-border text-[11px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] text-muted-foreground uppercase tracking-wider">Fuel Price (CDF/L)</label>
                <input type="number" value={editFuelPrice} onChange={e => setEditFuelPrice(e.target.value)}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-md bg-background border border-border text-[11px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
              </div>
              <div>
                <label className="text-[9px] text-muted-foreground uppercase tracking-wider">Service Interval (hrs)</label>
                <input type="number" value={editServiceInterval} onChange={e => setEditServiceInterval(e.target.value)}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-md bg-background border border-border text-[11px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="text-[10px] text-muted-foreground space-y-0.5">
                <div>Controller: <span className="text-foreground font-medium">{unit.controllerModel}</span></div>
                <div>Serial: <span className="text-foreground font-medium">{unit.serialNumber}</span></div>
              </div>
              <div className="flex justify-end items-end">
                <button onClick={handleSaveSettings}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-medium hover:bg-primary/90 transition-colors">
                  <Save size={12} /> Save
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Chart Panel */}
        {showChart && (
          <div className="mb-3 p-3 rounded-lg bg-secondary/30 border border-border animate-in slide-in-from-top-2" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-foreground">Fuel & Performance</span>
              <button onClick={(e) => { e.stopPropagation(); setShowChart(false); }} className="p-1 rounded hover:bg-secondary/50">
                <X size={12} className="text-muted-foreground" />
              </button>
            </div>

            {/* Mini KPIs */}
            <div className="grid grid-cols-4 gap-2 mb-3">
              {[
                { label: 'Fuel', value: `${unit.fuelPct}%`, icon: Fuel, color: unit.fuelPct > 50 ? 'hsl(var(--primary))' : unit.fuelPct > 25 ? 'hsl(var(--warning))' : 'hsl(var(--destructive))' },
                { label: 'Burn', value: isRunning ? `${unit.consumptionRate} L/h` : 'Idle', icon: TrendingDown, color: 'hsl(var(--destructive))' },
                { label: 'SFC', value: `${unit.specificFuelConsumption}`, icon: Gauge, color: 'hsl(var(--info))' },
                { label: 'kWh/L', value: `${unit.fuelEfficiency}`, icon: Droplets, color: 'hsl(var(--primary))' },
              ].map(k => (
                <div key={k.label} className="text-center p-1.5 rounded-md bg-background/50">
                  <k.icon size={10} className="mx-auto mb-0.5" style={{ color: k.color }} />
                  <div className="text-[8px] text-muted-foreground">{k.label}</div>
                  <div className="text-[12px] font-semibold" style={{ color: k.color }}>{k.value}</div>
                </div>
              ))}
            </div>

            {/* Tank Level Chart */}
            <div className="mb-2">
              <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-1">Tank Level Trend (24h)</div>
              <ResponsiveContainer width="100%" height={80}>
                <AreaChart data={fuelTrendData}>
                  <defs>
                    <linearGradient id={`fuelMini-${unit.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="h" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 8 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} hide />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Area type="monotone" dataKey="level" stroke="hsl(var(--primary))" strokeWidth={1.5} fill={`url(#fuelMini-${unit.id})`} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Consumption Rate Chart */}
            <div>
              <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-1">Consumption Rate (L/hr)</div>
              <ResponsiveContainer width="100%" height={60}>
                <BarChart data={fuelTrendData}>
                  <XAxis dataKey="h" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 8 }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="rate" fill="hsl(var(--destructive))" opacity={0.7} radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Cost summary */}
            <div className="mt-2 pt-2 border-t border-border/50 grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-[8px] text-muted-foreground">Daily Cost</div>
                <div className="text-[11px] font-semibold text-foreground">
                  CDF {isRunning ? (unit.consumptionRate * 24 * unit.fuelCostPerLitre).toLocaleString() : '0'}
                </div>
              </div>
              <div>
                <div className="text-[8px] text-muted-foreground">Cost/kWh</div>
                <div className="text-[11px] font-semibold text-foreground">
                  {isRunning && unit.powerKW > 0 ? `CDF ${((unit.consumptionRate * unit.fuelCostPerLitre) / unit.powerKW).toFixed(0)}` : '—'}
                </div>
              </div>
              <div>
                <div className="text-[8px] text-muted-foreground">Est. Runtime</div>
                <div className="text-[11px] font-semibold" style={{ color: unit.consumptionRate > 0 && (unit.fuelLitres / unit.consumptionRate) < 12 ? 'hsl(var(--destructive))' : 'hsl(var(--foreground))' }}>
                  {unit.consumptionRate > 0 ? `${(unit.fuelLitres / unit.consumptionRate).toFixed(1)} hrs` : '—'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Data grid — 2×2 */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-3">
          <div className="flex items-start gap-2">
            <Calendar size={13} className="text-destructive mt-0.5 shrink-0" />
            <div>
              <div className="text-[10px] text-muted-foreground font-medium">LU</div>
              <div className="text-[12px] font-medium text-foreground">{unit.lastUpdate}</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Zap size={13} className="text-primary mt-0.5 shrink-0" />
            <div>
              <div className="text-[10px] text-muted-foreground font-medium">POWER</div>
              <div className="text-[12px] font-medium text-foreground">
                {isRunning ? `${unit.powerKW} kW` : '0 kW'}
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Clock size={13} className="text-primary mt-0.5 shrink-0" />
            <div>
              <div className="text-[10px] text-muted-foreground font-medium">Since</div>
              <div className="text-[12px] font-medium text-foreground">{unit.since}</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Fuel size={13} className="text-destructive mt-0.5 shrink-0" />
            <div>
              <div className="text-[10px] text-muted-foreground font-medium">FUEL</div>
              <div className="text-[12px] font-medium text-foreground">{unit.fuelPct}%</div>
            </div>
          </div>
        </div>

        {/* Site / POI + View Details */}
        <div className="mt-3 pt-2 border-t border-border/50 flex items-end justify-between">
          <div className="flex items-start gap-2">
            <MapPin size={13} className="text-destructive mt-0.5 shrink-0" />
            <div>
              <div className="text-[10px] text-muted-foreground font-medium">Address</div>
              <div className="text-[11px] text-foreground leading-snug">{unit.address}</div>
            </div>
          </div>
          {onViewDetails && (
            <button
              onClick={(e) => { e.stopPropagation(); onViewDetails(); }}
              className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-medium hover:bg-primary/90 transition-colors shrink-0"
            >
              Details
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default GensetListItem;
