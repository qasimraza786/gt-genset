import { useMemo, useState } from 'react';
import { ArrowLeft, Wrench, Fuel, TrendingUp, Clock, DollarSign, AlertTriangle, CheckCircle2, Loader2, ChevronDown, ChevronUp,
  Zap, Thermometer, Gauge, Battery, Activity, Wind, Settings, PlugZap, Droplets, CircleDot, Power, Radio } from 'lucide-react';
import RemoteControlPanel from './RemoteControlPanel';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  AreaChart, Area, BarChart, Bar, ComposedChart, ReferenceLine, RadialBarChart, RadialBar, Cell } from 'recharts';
import { GensetUnit, PhaseData } from '@/data/gensets';
import { getHistoricalData, getMaintenanceRecords, getFuelRecords, MaintenanceRecord } from '@/data/gensetDetail';
import StatusBadge from './StatusBadge';
import KpiSelector from './KpiSelector';

interface GensetDetailViewProps {
  unit: GensetUnit;
  onBack: () => void;
}

const chartTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 12,
  fontSize: 12,
  color: 'hsl(var(--foreground))',
};

type DetailTab = 'fuel' | 'electrical' | 'engine' | 'control' | 'trends' | 'maintenance';

// === Reusable Metric Tile ===
const MetricTile = ({ label, value, unit: u, icon: Icon, color, warn }: {
  label: string; value: string | number; unit?: string; icon?: any; color?: string; warn?: boolean;
}) => (
  <div className={`card-inner p-3 ${warn ? 'ring-1 ring-warning/40' : ''}`}>
    <div className="flex items-center gap-1.5 mb-1">
      {Icon && <Icon size={12} style={{ color: color || 'hsl(var(--muted-foreground))' }} />}
      <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</span>
    </div>
    <div className="text-[18px] font-semibold leading-tight" style={{ color: color || 'hsl(var(--foreground))' }}>
      {value}<span className="text-[11px] font-normal text-muted-foreground ml-1">{u}</span>
    </div>
  </div>
);

// === Fuel Gauge Ring ===
const FuelGaugeRing = ({ pct, litres, capacity }: { pct: number; litres: number; capacity: number }) => {
  const color = pct > 50 ? 'hsl(var(--primary))' : pct > 25 ? 'hsl(var(--warning))' : 'hsl(var(--destructive))';
  const r = 52, c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <div className="flex flex-col items-center">
      <svg width="130" height="130" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="hsl(var(--border))" strokeWidth="10" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
          transform="rotate(-90 60 60)" style={{ transition: 'stroke-dashoffset 1s ease' }} />
        <text x="60" y="54" textAnchor="middle" fill={color} fontSize="24" fontWeight="600">{pct}%</text>
        <text x="60" y="72" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="10">{litres} / {capacity} L</text>
      </svg>
    </div>
  );
};

// === Phase Card ===
const PhaseCard = ({ label, phase, color }: { label: string; phase: PhaseData; color: string }) => (
  <div className="card-inner p-3">
    <div className="flex items-center gap-2 mb-2">
      <div className="w-2 h-2 rounded-full" style={{ background: color }} />
      <span className="text-[12px] font-semibold text-foreground">{label}</span>
    </div>
    <div className="grid grid-cols-3 gap-2 text-center">
      {[
        { l: 'Voltage', v: `${phase.voltage}V` },
        { l: 'Current', v: `${phase.current}A` },
        { l: 'kW', v: `${phase.powerKW}` },
      ].map(m => (
        <div key={m.l}>
          <div className="text-[9px] text-muted-foreground">{m.l}</div>
          <div className="text-[14px] font-medium text-foreground">{m.v}</div>
        </div>
      ))}
    </div>
    <div className="grid grid-cols-3 gap-2 text-center mt-2">
      {[
        { l: 'kVA', v: `${phase.powerKVA}` },
        { l: 'kVAR', v: `${phase.powerKVAR}` },
        { l: 'PF', v: `${phase.powerFactor}` },
      ].map(m => (
        <div key={m.l}>
          <div className="text-[9px] text-muted-foreground">{m.l}</div>
          <div className="text-[13px] font-medium text-foreground">{m.v}</div>
        </div>
      ))}
    </div>
  </div>
);

// === Maintenance Row ===
const MaintenanceRow = ({ record }: { record: MaintenanceRecord }) => {
  const [expanded, setExpanded] = useState(false);
  const typeColors: Record<string, string> = { Scheduled: '#00C896', Corrective: '#F5A623', Inspection: '#378ADD', Emergency: '#EF4444' };
  const statusIcons: Record<string, React.ReactNode> = {
    Completed: <CheckCircle2 size={14} className="text-primary" />,
    Pending: <AlertTriangle size={14} className="text-warning" />,
    'In progress': <Loader2 size={14} className="text-info animate-spin" />,
  };
  return (
    <div className="border-b border-border last:border-0">
      <button onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 py-3 px-1 text-left hover:bg-secondary/30 transition-colors rounded">
        <div className="w-[3px] self-stretch rounded-full shrink-0" style={{ background: typeColors[record.type] }} />
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-medium text-foreground">{record.description}</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">{record.type} · {record.technician} · {record.duration}</div>
        </div>
        <div className="text-right shrink-0 flex items-center gap-3">
          <div>
            <div className="text-[11px] text-muted-foreground">{record.date}</div>
            <div className="flex items-center gap-1 mt-0.5 justify-end">{statusIcons[record.status]}
              <span className="text-[11px] text-muted-foreground">{record.status}</span>
            </div>
          </div>
          {expanded ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
        </div>
      </button>
      {expanded && (
        <div className="pl-5 pr-2 pb-3 animate-fade-up">
          {record.parts.length > 0 && (
            <div className="mb-2">
              <div className="label-upper mb-1">Parts used</div>
              <div className="flex flex-wrap gap-1.5">
                {record.parts.map((p, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-full text-[10px] text-foreground bg-muted">{p}</span>
                ))}
              </div>
            </div>
          )}
          {record.cost > 0 && (
            <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <DollarSign size={12} /> Cost: ${record.cost.toLocaleString()}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// === MAIN COMPONENT ===
const GensetDetailView = ({ unit, onBack }: GensetDetailViewProps) => {
  const [tab, setTab] = useState<DetailTab>('fuel');
  const historicalData = useMemo(() => getHistoricalData(unit.id), [unit.id]);
  const maintenanceRecords = useMemo(() => getMaintenanceRecords(unit.id), [unit.id]);
  const fuelRecords = useMemo(() => getFuelRecords(unit.id), [unit.id]);

  const isRunning = unit.status === 'Running';
  const estRuntime = unit.consumptionRate > 0 ? (unit.fuelLitres / unit.consumptionRate).toFixed(1) : '—';
  const dailyCost = isRunning ? Math.round(unit.consumptionRate * 24 * unit.fuelCostPerLitre) : 0;
  const costPerKWh = isRunning && unit.powerKW > 0 ? ((unit.consumptionRate * unit.fuelCostPerLitre) / unit.powerKW).toFixed(1) : '—';
  const formatCDF = (val: number) => {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${Math.round(val / 1_000)}K`;
    return val.toLocaleString();
  };

  const totalConsumed = fuelRecords.reduce((s, f) => s + f.consumed, 0);
  const totalRuntime = fuelRecords.reduce((s, f) => s + f.runtime, 0);
  const totalCost = maintenanceRecords.reduce((s, r) => s + r.cost, 0);
  const pendingCount = maintenanceRecords.filter(r => r.status === 'Pending').length;

  const tabs: { key: DetailTab; label: string; icon: any }[] = [
    { key: 'fuel', label: 'Fuel & Cost', icon: Fuel },
    { key: 'electrical', label: '3-Phase Electrical', icon: Zap },
    { key: 'engine', label: 'Engine & Sensors', icon: Settings },
    { key: 'control', label: 'Remote Control', icon: Power },
    { key: 'trends', label: 'Trends', icon: TrendingUp },
    { key: 'maintenance', label: 'Maintenance', icon: Wrench },
  ];

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header */}
      <div className="space-y-3">
        {/* Back button + unit ID row */}
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 rounded-lg hover:bg-secondary/50 transition-colors text-muted-foreground hover:text-foreground">
            <ArrowLeft size={20} />
          </button>
          <span className="text-[18px] font-semibold text-foreground">{unit.id}</span>
          <StatusBadge status={unit.status} pulse={isRunning} />
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-secondary text-secondary-foreground">{unit.controllerMode}</span>
          <div className="ml-auto text-[10px] text-muted-foreground">Last: {unit.lastUpdate}</div>
        </div>

        {/* Customizable KPI tiles */}
        <KpiSelector unit={unit} />
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 border-b border-border pb-0">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-[12px] font-medium transition-colors border-b-2 -mb-[1px]
              ${tab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {/* === FUEL & COST TAB === */}
      {tab === 'fuel' && (
        <div className="space-y-4">
          {/* Row 1: Fuel Gauge + Key Metrics + Fuel Events Timeline */}
          <div className="grid grid-cols-12 gap-4">
            {/* Fuel Gauge — large, prominent */}
            <div className="col-span-3 card-surface p-5 flex flex-col items-center justify-center">
              <div className="label-upper mb-2">Tank Status</div>
              <FuelGaugeRing pct={unit.fuelPct} litres={unit.fuelLitres} capacity={unit.tankCapacity} />
              <div className="mt-3 w-full space-y-1.5">
                <div className="flex justify-between text-[10px]">
                  <span className="text-muted-foreground">Tank Capacity</span>
                  <span className="text-foreground font-medium">{unit.tankCapacity} L</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-muted-foreground">Current Level</span>
                  <span className="text-foreground font-medium">{unit.fuelLitres} L</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-muted-foreground">Last Refill</span>
                  <span className="text-foreground font-medium">{unit.lastRefillDate}</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-muted-foreground">Refill Qty</span>
                  <span className="text-foreground font-medium">{unit.lastRefillLitres} L</span>
                </div>
              </div>
            </div>

            {/* Key KPIs — 2 rows of 3 */}
            <div className="col-span-5 grid grid-cols-3 gap-3">
              <MetricTile label="Burn Rate" value={unit.consumptionRate} unit="L/hr" icon={Droplets} color="hsl(var(--destructive))" />
              <MetricTile label="Avg Rate (24h)" value={unit.avgConsumptionRate} unit="L/hr" icon={Activity} color="hsl(var(--info))" />
              <MetricTile label="Est. Runtime" value={estRuntime} unit="hrs" icon={Clock}
                color={Number(estRuntime) < 12 ? 'hsl(var(--destructive))' : Number(estRuntime) < 24 ? 'hsl(var(--warning))' : 'hsl(var(--primary))'} />
              <MetricTile label="SFC" value={unit.specificFuelConsumption} unit="g/kWh" icon={Gauge}
                color={unit.specificFuelConsumption > 240 ? 'hsl(var(--warning))' : 'hsl(var(--primary))'} />
              <MetricTile label="Fuel Efficiency" value={unit.fuelEfficiency} unit="kWh/L" icon={TrendingUp} color="hsl(var(--primary))" />
              <MetricTile label="Lifetime Used" value={`${(unit.totalFuelUsed / 1000).toFixed(0)}k`} unit="litres" icon={Fuel} />
            </div>

            {/* Fuel Fill & Eject Events */}
            <div className="col-span-4 card-surface p-4 flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <Fuel size={14} className="text-primary" />
                <span className="text-[12px] font-semibold text-foreground">Fuel Events Log</span>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2" style={{ maxHeight: 220, scrollbarWidth: 'thin' }}>
                {(() => {
                  const events = [
                    { type: 'fill' as const, date: unit.lastRefillDate, qty: unit.lastRefillLitres, level: unit.fuelPct + 15, by: 'Tanker #T-204' },
                    { type: 'fill' as const, date: '05/04/2026', qty: 400, level: 82, by: 'Tanker #T-112' },
                    { type: 'fill' as const, date: '28/03/2026', qty: 600, level: 90, by: 'Tanker #T-204' },
                    ...(fuelRecords.some(f => f.anomaly) ? [
                      { type: 'eject' as const, date: '03/04/2026', qty: Math.round(fuelRecords.find(f => f.anomaly)?.expectedLevel || 0) - Math.round(fuelRecords.find(f => f.anomaly)?.level || 0), level: fuelRecords.find(f => f.anomaly)?.level || 0, by: 'Suspected theft' },
                    ] : []),
                    { type: 'fill' as const, date: '20/03/2026', qty: 500, level: 88, by: 'Tanker #T-305' },
                  ];
                  return events.map((ev, i) => (
                    <div key={i} className={`flex items-center gap-2.5 p-2 rounded-lg border ${
                      ev.type === 'eject' ? 'border-destructive/30 bg-destructive/5' : 'border-border bg-secondary/20'
                    }`}>
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        ev.type === 'eject' ? 'bg-destructive/15' : 'bg-primary/10'
                      }`}>
                        {ev.type === 'fill'
                          ? <Fuel size={13} className="text-primary" />
                          : <AlertTriangle size={13} className="text-destructive" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[11px] font-semibold ${ev.type === 'eject' ? 'text-destructive' : 'text-foreground'}`}>
                            {ev.type === 'fill' ? `+${ev.qty} L Filled` : `-${ev.qty} L Ejected`}
                          </span>
                        </div>
                        <div className="text-[9px] text-muted-foreground">{ev.date} · {ev.by} · Level: {ev.level}%</div>
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>

          {/* Row 2: Cost Analytics */}
          <div className="grid grid-cols-4 gap-3">
            <div className="card-inner p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <DollarSign size={18} className="text-warning" />
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-wider text-muted-foreground">Daily Fuel Cost</div>
                <div className="text-[18px] font-bold text-warning">CDF {formatCDF(dailyCost)}</div>
                <div className="text-[9px] text-muted-foreground">@ CDF {unit.fuelCostPerLitre}/L</div>
              </div>
            </div>
            <div className="card-inner p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <DollarSign size={18} className="text-info" />
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-wider text-muted-foreground">Cost per kWh</div>
                <div className="text-[18px] font-bold text-info">CDF {costPerKWh}</div>
                <div className="text-[9px] text-muted-foreground">{isRunning ? 'Active generation' : 'Unit idle'}</div>
              </div>
            </div>
            <div className="card-inner p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <TrendingUp size={18} className="text-primary" />
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-wider text-muted-foreground">Weekly Consumption</div>
                <div className="text-[18px] font-bold text-foreground">{totalConsumed.toLocaleString()} L</div>
                <div className="text-[9px] text-muted-foreground">{totalRuntime.toFixed(0)} hrs runtime</div>
              </div>
            </div>
            <div className="card-inner p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle size={18} className="text-destructive" />
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-wider text-muted-foreground">Anomalies Detected</div>
                <div className="text-[18px] font-bold" style={{ color: fuelRecords.filter(f => f.anomaly).length > 0 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))' }}>
                  {fuelRecords.filter(f => f.anomaly).length}
                </div>
                <div className="text-[9px] text-muted-foreground">{fuelRecords.filter(f => f.anomaly).length > 0 ? 'Review required' : 'No issues'}</div>
              </div>
            </div>
          </div>

          {/* Row 3: Charts — 3 columns */}
          <div className="grid grid-cols-3 gap-4">
            {/* Tank Level with Anomaly Markers */}
            <div className="card-surface p-4">
              <div className="label-upper mb-3">Tank Level Trend</div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={fuelRecords}>
                  <defs>
                    <linearGradient id="fuelGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expectedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--warning))" stopOpacity={0.15} />
                      <stop offset="100%" stopColor="hsl(var(--warning))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={30} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <ReferenceLine y={25} stroke="hsl(var(--destructive))" strokeDasharray="4 4" label={{ value: 'Low', fill: 'hsl(var(--destructive))', fontSize: 9 }} />
                  <Area type="monotone" dataKey="expectedLevel" name="Expected" stroke="hsl(var(--warning))" strokeWidth={1.5} strokeDasharray="4 4" fill="url(#expectedGrad)" />
                  <Area type="monotone" dataKey="level" name="Actual" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#fuelGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Consumption vs Refills */}
            <div className="card-surface p-4">
              <div className="label-upper mb-3">Consumption vs Refills</div>
              <ResponsiveContainer width="100%" height={200}>
                <ComposedChart data={fuelRecords}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Bar dataKey="consumed" name="Consumed (L)" fill="hsl(var(--destructive))" opacity={0.7} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="refilled" name="Refilled (L)" fill="hsl(var(--primary))" opacity={0.7} radius={[4, 4, 0, 0]} />
                  <Line type="monotone" dataKey="avgRate" name="Avg Rate" stroke="hsl(var(--warning))" strokeWidth={2} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Runtime & Efficiency */}
            <div className="card-surface p-4">
              <div className="label-upper mb-3">Daily Runtime (hrs)</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={fuelRecords}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={25} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="runtime" name="Runtime (hrs)" fill="hsl(var(--info))" opacity={0.8} radius={[4, 4, 0, 0]}>
                    {fuelRecords.map((entry, idx) => (
                      <Cell key={idx} fill={entry.anomaly ? 'hsl(var(--destructive))' : 'hsl(var(--info))'} opacity={0.8} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Row 4: Fuel Theft / Anomaly Detection Panel */}
          {fuelRecords.some(f => f.anomaly) && (
            <div className="card-surface p-4 border-l-4 border-l-destructive">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={16} className="text-destructive" />
                <span className="text-[14px] font-semibold text-destructive">Fuel Anomaly Detection</span>
                <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-medium bg-destructive/10 text-destructive">
                  {fuelRecords.filter(f => f.anomaly).length} anomal{fuelRecords.filter(f => f.anomaly).length > 1 ? 'ies' : 'y'}
                </span>
              </div>
              <div className="space-y-2">
                {fuelRecords.filter(f => f.anomaly).map((f, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-destructive/5 border border-destructive/20">
                    <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0">
                      <AlertTriangle size={14} className="text-destructive" />
                    </div>
                    <div className="flex-1">
                      <div className="text-[12px] font-semibold text-destructive">
                        Unexpected drop on {f.date} — {f.expectedLevel - f.level}% discrepancy
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        Expected: {f.expectedLevel}% → Actual: {f.level}% · Possible theft: ~{Math.round((f.expectedLevel - f.level) * unit.tankCapacity / 100)} L
                      </div>
                    </div>
                    <span className="px-2 py-1 rounded-lg text-[10px] font-medium bg-destructive/10 text-destructive">Investigate</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* === 3-PHASE ELECTRICAL TAB === */}
      {tab === 'electrical' && (
        <div className="space-y-4">
          {/* Phase cards */}
          <div className="grid grid-cols-3 gap-4">
            <PhaseCard label="Phase L1 (R)" phase={unit.phaseL1} color="#EF4444" />
            <PhaseCard label="Phase L2 (Y)" phase={unit.phaseL2} color="#F5A623" />
            <PhaseCard label="Phase L3 (B)" phase={unit.phaseL3} color="#3B82F6" />
          </div>

          {/* Line voltages + totals */}
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-4 card-surface p-4">
              <div className="label-upper mb-3">Line-to-Line Voltages</div>
              <div className="space-y-3">
                {[
                  { label: 'L1-L2', value: unit.lineVoltageL1L2, color: '#EF4444' },
                  { label: 'L2-L3', value: unit.lineVoltageL2L3, color: '#F5A623' },
                  { label: 'L3-L1', value: unit.lineVoltageL3L1, color: '#3B82F6' },
                ].map(lv => (
                  <div key={lv.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: lv.color }} />
                      <span className="text-[12px] text-muted-foreground">{lv.label}</span>
                    </div>
                    <span className="text-[16px] font-semibold text-foreground">{lv.value} V</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-8 grid grid-cols-4 gap-3">
              <MetricTile label="Total Power" value={unit.powerKW} unit="kW" icon={Zap} color="hsl(var(--primary))" />
              <MetricTile label="Apparent" value={unit.powerKVA} unit="kVA" icon={Zap} color="hsl(var(--info))" />
              <MetricTile label="Reactive" value={unit.powerKVAR} unit="kVAR" icon={Activity} color="hsl(var(--warning))" />
              <MetricTile label="Power Factor" value={unit.powerFactor} unit="" icon={CircleDot}
                color={unit.powerFactor < 0.85 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'} />
              <MetricTile label="Frequency" value={unit.frequency} unit="Hz" icon={Activity}
                color={Math.abs(unit.frequency - 50) > 0.5 ? 'hsl(var(--warning))' : 'hsl(var(--primary))'} />
              <MetricTile label="Rated Power" value={unit.ratedKW} unit="kW" icon={Gauge} />
              <MetricTile label="Energy (kWh)" value={`${(unit.totalEnergyKWh / 1000).toFixed(0)}k`} unit="kWh" icon={Zap} />
              <MetricTile label="Energy (kVAh)" value={`${(unit.totalRunEnergyKVAh / 1000).toFixed(0)}k`} unit="kVAh" icon={Zap} />
            </div>
          </div>

          {/* Mains/Utility */}
          <div className="card-surface p-4">
            <div className="flex items-center gap-2 mb-3">
              <PlugZap size={16} className="text-info" />
              <span className="text-[14px] font-medium text-foreground">Mains / Utility Supply</span>
              <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-medium ${unit.mains.available ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
                {unit.mains.available ? 'Available' : 'Unavailable'}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-3">
              <MetricTile label="Mains L1" value={unit.mains.voltageL1} unit="V" icon={Zap} />
              <MetricTile label="Mains L2" value={unit.mains.voltageL2} unit="V" icon={Zap} />
              <MetricTile label="Mains L3" value={unit.mains.voltageL3} unit="V" icon={Zap} />
              <MetricTile label="Mains Freq" value={unit.mains.frequency} unit="Hz" icon={Activity} />
            </div>
          </div>
        </div>
      )}

      {/* === ENGINE & SENSORS TAB === */}
      {tab === 'engine' && (
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-3">
            <MetricTile label="Engine RPM" value={unit.rpm} unit="rpm" icon={Gauge}
              color={unit.rpm > 0 ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} />
            <MetricTile label="Engine Load" value={unit.engineLoad} unit="%" icon={Activity}
              color={unit.engineLoad > 85 ? 'hsl(var(--destructive))' : unit.engineLoad > 70 ? 'hsl(var(--warning))' : 'hsl(var(--primary))'} />
            <MetricTile label="Oil Pressure" value={unit.oilPressure} unit="bar" icon={Droplets}
              color={unit.oilPressure < 2 && unit.oilPressure > 0 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'} warn={unit.oilPressure < 2 && unit.oilPressure > 0} />
            <MetricTile label="Coolant Temp" value={unit.coolantTemp} unit="°C" icon={Thermometer}
              color={unit.coolantTemp > 95 ? 'hsl(var(--destructive))' : unit.coolantTemp > 85 ? 'hsl(var(--warning))' : 'hsl(var(--primary))'} />
          </div>
          <div className="grid grid-cols-4 gap-3">
            <MetricTile label="Exhaust Temp" value={unit.exhaustTemp} unit="°C" icon={Thermometer}
              color={unit.exhaustTemp > 450 ? 'hsl(var(--destructive))' : 'hsl(var(--foreground))'} />
            <MetricTile label="Turbo Boost" value={unit.turboBoostPressure} unit="bar" icon={Wind} color="hsl(var(--info))" />
            <MetricTile label="Intake Air" value={unit.intakeAirTemp} unit="°C" icon={Wind} />
            <MetricTile label="Oil Temp" value={unit.oilTemp} unit="°C" icon={Thermometer}
              color={unit.oilTemp > 110 ? 'hsl(var(--destructive))' : 'hsl(var(--foreground))'} />
          </div>
          <div className="grid grid-cols-4 gap-3">
            <MetricTile label="Crankcase" value={unit.crankcasePress} unit="mbar" icon={Gauge} />
            <MetricTile label="Charge Alt V" value={unit.chargeAltVoltage} unit="V" icon={Battery} color="hsl(var(--info))" />
            <MetricTile label="Earth Current" value={unit.earthCurrent} unit="A" icon={Zap}
              color={unit.earthCurrent > 2 ? 'hsl(var(--destructive))' : 'hsl(var(--foreground))'} warn={unit.earthCurrent > 2} />
            <MetricTile label="Engine Starts" value={unit.engineStarts.toLocaleString()} unit="" icon={Power} />
          </div>
          <div className="grid grid-cols-4 gap-3">
            <MetricTile label="Battery Voltage" value={unit.batteryVoltage} unit="V" icon={Battery}
              color={unit.batteryVoltage < 24.5 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'} warn={unit.batteryVoltage < 24.5} />
            <MetricTile label="Run Hours" value={unit.runHours.toLocaleString()} unit="hrs" icon={Clock} />
            <MetricTile label="Next Service" value={unit.hoursToService <= 0 ? 'OVERDUE' : `${unit.hoursToService}`} unit={unit.hoursToService > 0 ? 'hrs' : ''}
              icon={Wrench} color={unit.hoursToService <= 0 ? 'hsl(var(--destructive))' : unit.hoursToService < 100 ? 'hsl(var(--warning))' : 'hsl(var(--primary))'} warn={unit.hoursToService <= 0} />
            <MetricTile label="Efficiency" value={unit.efficiency} unit="%" icon={TrendingUp}
              color={unit.efficiency > 85 ? 'hsl(var(--primary))' : 'hsl(var(--warning))'} />
          </div>

          {/* Controller Info */}
          <div className="card-surface p-4">
            <div className="label-upper mb-3">Controller & Unit Information</div>
            <div className="grid grid-cols-4 gap-4 text-[12px]">
              {[
                { l: 'Controller', v: unit.controllerModel },
                { l: 'Engine', v: unit.engine },
                { l: 'Alternator', v: unit.alternator },
                { l: 'Serial No.', v: unit.serialNumber },
                { l: 'Mode', v: unit.controllerMode },
                { l: 'Service Interval', v: `${unit.serviceIntervalHrs} hrs` },
                { l: 'Site', v: unit.site },
                { l: 'Address', v: unit.address },
              ].map(i => (
                <div key={i.l}>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{i.l}</div>
                  <div className="text-foreground font-medium mt-0.5">{i.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* === REMOTE CONTROL TAB === */}
      {tab === 'control' && (
        <RemoteControlPanel unit={unit} />
      )}

      {/* === TRENDS TAB === */}
      {tab === 'trends' && (
        <div className="space-y-4">
          <div className="card-surface p-5">
            <div className="text-[15px] font-medium text-foreground flex items-center gap-2 mb-4">
              <TrendingUp size={16} className="text-primary" /> 7-Day Historical Trends
            </div>
            <div className="grid grid-cols-2 gap-4">
              {/* Load */}
              <div>
                <div className="label-upper mb-2">Load (kW)</div>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={historicalData}>
                    <defs><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00C896" stopOpacity={0.3}/><stop offset="100%" stopColor="#00C896" stopOpacity={0}/></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /><XAxis dataKey="timestamp" tick={{ fontSize: 8, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} interval={8} />
                    <YAxis tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} width={35} /><Tooltip contentStyle={chartTooltipStyle} />
                    <Area type="monotone" dataKey="loadKW" stroke="#00C896" strokeWidth={2} fill="url(#gl)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              {/* RPM */}
              <div>
                <div className="label-upper mb-2">Engine RPM</div>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={historicalData}>
                    <defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#F5A623" stopOpacity={0.3}/><stop offset="100%" stopColor="#F5A623" stopOpacity={0}/></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /><XAxis dataKey="timestamp" tick={{ fontSize: 8, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} interval={8} />
                    <YAxis domain={[0, 2000]} tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} width={35} /><Tooltip contentStyle={chartTooltipStyle} />
                    <Area type="monotone" dataKey="rpm" stroke="#F5A623" strokeWidth={2} fill="url(#gr)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              {/* Voltage */}
              <div>
                <div className="label-upper mb-2">Voltage (V)</div>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={historicalData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /><XAxis dataKey="timestamp" tick={{ fontSize: 8, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} interval={8} />
                    <YAxis domain={[380, 450]} tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} width={35} /><Tooltip contentStyle={chartTooltipStyle} />
                    <Line type="monotone" dataKey="voltage" stroke="#378ADD" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              {/* Coolant & Oil */}
              <div>
                <div className="label-upper mb-2">Coolant Temp & Oil Pressure</div>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={historicalData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /><XAxis dataKey="timestamp" tick={{ fontSize: 8, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} interval={8} />
                    <YAxis tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} width={35} /><Tooltip contentStyle={chartTooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Line type="monotone" dataKey="coolantTemp" name="Coolant °C" stroke="#EF4444" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="oilPressure" name="Oil (bar)" stroke="#7C6DED" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === MAINTENANCE TAB === */}
      {tab === 'maintenance' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="card-surface p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Wrench size={16} className="text-warning" />
                <div className="text-[15px] font-medium text-foreground">Maintenance Log</div>
              </div>
              {pendingCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-warning/15 text-warning">{pendingCount} pending</span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="card-inner p-3 text-center">
                <div className="text-[10px] text-muted-foreground">Records</div>
                <div className="text-[16px] font-medium text-foreground">{maintenanceRecords.length}</div>
              </div>
              <div className="card-inner p-3 text-center">
                <div className="text-[10px] text-muted-foreground">Total cost</div>
                <div className="text-[16px] font-medium text-foreground">${totalCost}</div>
              </div>
              <div className="card-inner p-3 text-center">
                <div className="text-[10px] text-muted-foreground">Hrs to service</div>
                <div className="text-[16px] font-medium" style={{ color: unit.hoursToService <= 0 ? 'hsl(var(--destructive))' : unit.hoursToService <= 100 ? 'hsl(var(--warning))' : 'hsl(var(--primary))' }}>
                  {unit.hoursToService <= 0 ? 'Overdue' : unit.hoursToService}
                </div>
              </div>
            </div>
            <div className="max-h-[400px] overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin' }}>
              {maintenanceRecords.length > 0 ? maintenanceRecords.map(r => (
                <MaintenanceRow key={r.id} record={r} />
              )) : (
                <div className="text-[12px] text-muted-foreground text-center py-8">No records</div>
              )}
            </div>
          </div>

          {/* Fuel analytics summary */}
          <div className="card-surface p-5">
            <div className="flex items-center gap-2 mb-4">
              <Fuel size={16} className="text-primary" />
              <div className="text-[15px] font-medium text-foreground">Weekly Fuel Summary</div>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="card-inner p-3 text-center">
                <div className="text-[10px] text-muted-foreground">Total consumed</div>
                <div className="text-[16px] font-medium text-foreground">{totalConsumed} L</div>
              </div>
              <div className="card-inner p-3 text-center">
                <div className="text-[10px] text-muted-foreground">Runtime</div>
                <div className="text-[16px] font-medium text-foreground">{totalRuntime.toFixed(0)} hrs</div>
              </div>
              <div className="card-inner p-3 text-center">
                <div className="text-[10px] text-muted-foreground">Avg rate</div>
                <div className="text-[16px] font-medium text-info">{totalRuntime > 0 ? (totalConsumed / totalRuntime).toFixed(1) : 0} L/hr</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <ComposedChart data={fuelRecords}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="consumed" name="Consumed (L)" fill="hsl(var(--destructive))" opacity={0.7} radius={[4, 4, 0, 0]} />
                <Bar dataKey="refilled" name="Refilled (L)" fill="hsl(var(--primary))" opacity={0.7} radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="level" name="Level %" stroke="hsl(var(--info))" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default GensetDetailView;
