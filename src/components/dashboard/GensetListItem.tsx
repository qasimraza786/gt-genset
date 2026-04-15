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

const getStoredOverrides = (unitId: string) => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`genset-config-${unitId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const formatDuration = (totalMinutes: number) => {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${hrs}h ${mins}m`;
};

const GensetListItem = ({ unit, isActive, onClick, onViewDetails }: GensetListItemProps) => {
  const isRunning = unit.status === 'Running';
  const savedOverrides = getStoredOverrides(unit.id);

  const [showSettings, setShowSettings] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [editName, setEditName] = useState(savedOverrides?.name || unit.id);
  const [editSite, setEditSite] = useState(savedOverrides?.site || unit.site);
  const [editAddress, setEditAddress] = useState(savedOverrides?.address || unit.address);
  const [editFuelPrice, setEditFuelPrice] = useState(String(savedOverrides?.fuelPrice || unit.fuelCostPerLitre));
  const [editServiceInterval, setEditServiceInterval] = useState(String(savedOverrides?.serviceInterval || unit.serviceIntervalHrs));

  const displayName = editName.trim() || unit.id;
  const displaySite = editSite.trim() || unit.site;
  const displayAddress = editAddress.trim() || unit.address;

  // Generate mini chart data
  const fuelTrendData = Array.from({ length: 12 }, (_, i) => ({
    h: `${i * 2}h`,
    level: Math.max(15, unit.fuelPct - (i * (unit.consumptionRate > 0 ? unit.consumptionRate * 2 / unit.tankCapacity * 100 : 0.5)) + (Math.random() * 5 - 2.5)),
    rate: +(unit.consumptionRate > 0 ? unit.consumptionRate + (Math.random() * 6 - 3) : Math.random() * 3).toFixed(1),
  })).reverse();

  const handleSaveSettings = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(`genset-config-${unit.id}`, JSON.stringify({
        name: editName,
        site: editSite,
        address: editAddress,
        fuelPrice: editFuelPrice,
        serviceInterval: editServiceInterval,
      }));
    }
    toast.success(`Settings saved for ${editName || unit.id}`, {
      description: `Site: ${editSite} · Fuel: CDF ${editFuelPrice}/L · Service: ${editServiceInterval} hrs`,
    });
    setShowSettings(false);
  };

  const runtimeSeed = unit.id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const runningSinceMinutes = isRunning ? 60 + (runtimeSeed % 300) : 0;
  const todayExtraMinutes = isRunning ? 30 + ((runtimeSeed * 11) % 240) : unit.status === 'Standby' ? (runtimeSeed % 180) : 0;
  const todayRunMinutes = isRunning ? runningSinceMinutes + todayExtraMinutes : todayExtraMinutes;
  const runningSince = isRunning ? formatDuration(runningSinceMinutes) : null;
  const todayRun = formatDuration(todayRunMinutes);
  const todayFuelUsed = isRunning ? Math.round(unit.consumptionRate * (todayRunMinutes / 60)) : 0;

  const statusColor = unit.status === 'Running' ? 'text-green-500' : unit.status === 'Standby' ? 'text-blue-500' : 'text-amber-500';
  const statusBorderColor = unit.status === 'Running' ? 'border-l-green-500' : unit.status === 'Standby' ? 'border-l-blue-500' : 'border-l-amber-500';
  const statusBgDot = unit.status === 'Running' ? 'bg-green-500' : unit.status === 'Standby' ? 'bg-blue-500' : 'bg-amber-500';

  return (
    <div
      onClick={onClick}
      className={`cursor-pointer transition-all duration-200 border-b border-border last:border-0 border-l-[3px] ${
        isActive ? `bg-primary/5 ${statusBorderColor}` : `hover:bg-secondary/30 border-l-transparent`
      }`}
    >
      <div className="p-4">
        {/* Top row: Icon + Name + Status badge */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Zap size={18} className="text-primary" />
            </div>
            <div>
              <div className="text-[15px] font-bold text-foreground">{displayName}</div>
              <div className="text-[11px] text-muted-foreground">{displaySite}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[9px] font-semibold bg-secondary text-secondary-foreground">{unit.controller}</span>
            <div className="flex items-center gap-1 relative z-10">
              <button
                onClick={(e) => { e.stopPropagation(); e.preventDefault(); setShowSettings(prev => !prev); setShowChart(false); }}
                className={`p-2 rounded-md transition-colors ${showSettings ? 'bg-primary/15 text-primary' : 'hover:bg-secondary/50 text-muted-foreground'}`}
                title="Unit Settings"
              >
                <Settings size={14} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); e.preventDefault(); setShowChart(prev => !prev); setShowSettings(false); }}
                className={`p-2 rounded-md transition-colors ${showChart ? 'bg-primary/15 text-primary' : 'hover:bg-secondary/50 text-muted-foreground'}`}
                title="Charts"
              >
                <BarChart3 size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Status line */}
        <div className="flex items-center gap-2 mb-3">
          <div className={`w-2 h-2 rounded-full ${statusBgDot} ${isRunning ? 'animate-pulse' : ''}`} />
          <span className={`text-[12px] font-semibold ${statusColor}`}>{unit.status.toUpperCase()}</span>
          {runningSince && (
            <span className="text-[11px] text-muted-foreground">· Running {runningSince}</span>
          )}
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
            <div className="flex justify-between items-end pt-1">
              <div className="text-[10px] text-muted-foreground space-y-0.5">
                <div>Controller: <span className="text-foreground font-medium">{unit.controllerModel}</span></div>
                <div>Serial: <span className="text-foreground font-medium">{unit.serialNumber}</span></div>
              </div>
              <button onClick={handleSaveSettings}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-medium hover:bg-primary/90 transition-colors">
                <Save size={12} /> Save
              </button>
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
            <div className="mb-2">
              <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-1">Tank Level (24h)</div>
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
            <div>
              <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-1">Consumption (L/hr)</div>
              <ResponsiveContainer width="100%" height={60}>
                <BarChart data={fuelTrendData}>
                  <XAxis dataKey="h" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 8 }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="rate" fill="hsl(var(--destructive))" opacity={0.7} radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* 2×2 KPI grid — matching reference card style */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-secondary/30">
            <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center">
              <Clock size={14} className="text-muted-foreground" />
            </div>
            <div>
              <div className="text-[9px] text-muted-foreground uppercase tracking-wider">Last Updated</div>
              <div className="text-[12px] font-semibold text-foreground">{unit.lastUpdate}</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-secondary/30">
            <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center">
              <Fuel size={14} className="text-primary" />
            </div>
            <div>
              <div className="text-[9px] text-muted-foreground uppercase tracking-wider">Fuel Remaining</div>
              <div className="text-[12px] font-semibold text-foreground">{unit.fuelLitres}/{unit.tankCapacity} L ({unit.fuelPct}%)</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-secondary/30">
            <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center">
              <Clock size={14} className="text-primary" />
            </div>
            <div>
              <div className="text-[9px] text-muted-foreground uppercase tracking-wider">Today Run</div>
              <div className="text-[12px] font-semibold text-foreground">{todayRun}</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-secondary/30">
            <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center">
              <Droplets size={14} className="text-destructive" />
            </div>
            <div>
              <div className="text-[9px] text-muted-foreground uppercase tracking-wider">Today Fuel Used</div>
              <div className="text-[12px] font-semibold text-foreground">{todayFuelUsed} L</div>
            </div>
          </div>
        </div>

        {/* Address + Details */}
        <div className="pt-2 border-t border-border/50 flex items-center justify-between">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <MapPin size={13} className="text-muted-foreground shrink-0" />
            <span className="text-[11px] text-muted-foreground truncate">{displayAddress}</span>
          </div>
          {onViewDetails && (
            <button
              onClick={(e) => { e.stopPropagation(); onViewDetails(); }}
              className="ml-2 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-medium hover:bg-primary/90 transition-colors shrink-0"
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
