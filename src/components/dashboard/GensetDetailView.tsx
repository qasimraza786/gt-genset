import { useMemo, useState } from 'react';
import { ArrowLeft, Wrench, Fuel, TrendingUp, Clock, DollarSign, AlertTriangle, CheckCircle2, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  AreaChart, Area, BarChart, Bar, ComposedChart, ReferenceLine } from 'recharts';
import { GensetUnit } from '@/data/gensets';
import { getHistoricalData, getMaintenanceRecords, getFuelRecords, MaintenanceRecord } from '@/data/gensetDetail';
import StatusBadge from './StatusBadge';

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

type TrendMetric = 'loadKW' | 'rpm' | 'voltage' | 'coolantTemp' | 'oilPressure' | 'frequency';

const metricConfig: Record<TrendMetric, { label: string; color: string; unit: string; domain: [number, number] }> = {
  loadKW: { label: 'Load (kW)', color: '#00C896', unit: 'kW', domain: [0, 300] },
  rpm: { label: 'Engine RPM', color: '#F5A623', unit: 'rpm', domain: [0, 2000] },
  voltage: { label: 'Voltage (V)', color: '#378ADD', unit: 'V', domain: [380, 450] },
  coolantTemp: { label: 'Coolant Temp (°C)', color: '#EF4444', unit: '°C', domain: [0, 110] },
  oilPressure: { label: 'Oil Pressure (bar)', color: '#7C6DED', unit: 'bar', domain: [0, 7] },
  frequency: { label: 'Frequency (Hz)', color: '#00C896', unit: 'Hz', domain: [48, 52] },
};

const typeColors: Record<string, string> = {
  Scheduled: '#00C896', Corrective: '#F5A623', Inspection: '#378ADD', Emergency: '#EF4444',
};

const statusIcons: Record<string, React.ReactNode> = {
  Completed: <CheckCircle2 size={14} className="text-primary" />,
  Pending: <AlertTriangle size={14} className="text-warning" />,
  'In progress': <Loader2 size={14} className="text-info animate-spin" />,
};

const MaintenanceRow = ({ record }: { record: MaintenanceRecord }) => {
  const [expanded, setExpanded] = useState(false);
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

const GensetDetailView = ({ unit, onBack }: GensetDetailViewProps) => {
  const [selectedMetrics, setSelectedMetrics] = useState<TrendMetric[]>(['loadKW', 'coolantTemp']);
  const [trendTab, setTrendTab] = useState<'multi' | 'rpm' | 'voltage' | 'frequency'>('multi');

  const historicalData = useMemo(() => getHistoricalData(unit.id), [unit.id]);
  const maintenanceRecords = useMemo(() => getMaintenanceRecords(unit.id), [unit.id]);
  const fuelRecords = useMemo(() => getFuelRecords(unit.id), [unit.id]);

  const totalConsumed = fuelRecords.reduce((s, f) => s + f.consumed, 0);
  const totalRuntime = fuelRecords.reduce((s, f) => s + f.runtime, 0);
  const avgConsumption = totalRuntime > 0 ? (totalConsumed / totalRuntime).toFixed(1) : '0';
  const totalCost = maintenanceRecords.reduce((s, r) => s + r.cost, 0);
  const pendingCount = maintenanceRecords.filter(r => r.status === 'Pending').length;

  const toggleMetric = (m: TrendMetric) => {
    setSelectedMetrics(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m].slice(-3));
  };

  const metricKeys: TrendMetric[] = ['loadKW', 'rpm', 'voltage', 'coolantTemp', 'oilPressure', 'frequency'];

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 rounded-lg hover:bg-secondary/50 transition-colors text-muted-foreground hover:text-foreground">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <span className="text-[18px] font-medium text-purple">{unit.id}</span>
            <StatusBadge status={unit.status} pulse={unit.status === 'Running'} />
          </div>
          <div className="text-[12px] text-muted-foreground">{unit.site} · {unit.controller} · {unit.engine}</div>
        </div>
        <div className="flex gap-2">
          {[
            { label: 'Run hours', value: `${unit.runHours.toLocaleString()} hrs`, icon: Clock },
            { label: 'Power', value: `${unit.powerKW} kW`, icon: TrendingUp },
            { label: 'Fuel', value: `${unit.fuelPct}%`, icon: Fuel },
          ].map(s => (
            <div key={s.label} className="card-surface px-4 py-2.5 flex items-center gap-2.5">
              <s.icon size={16} className="text-muted-foreground" />
              <div>
                <div className="text-[10px] text-muted-foreground">{s.label}</div>
                <div className="text-[14px] font-medium text-foreground">{s.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 1: Historical Trends */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[15px] font-medium text-foreground flex items-center gap-2">
              <TrendingUp size={16} className="text-primary" /> Historical trends — 7 days
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Select up to 3 parameters to overlay</div>
          </div>
          <div className="flex gap-1">
            {(['multi', 'rpm', 'voltage', 'frequency'] as const).map(t => (
              <button key={t} onClick={() => setTrendTab(t)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-colors
                  ${t === trendTab ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground'}`}>
                {t === 'multi' ? 'Multi-param' : metricConfig[t]?.label.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {trendTab === 'multi' && (
          <div className="flex gap-2 mb-4 flex-wrap">
            {metricKeys.map(m => (
              <button key={m} onClick={() => toggleMetric(m)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all border`}
                style={{
                  borderColor: selectedMetrics.includes(m) ? metricConfig[m].color : 'hsl(var(--border))',
                  background: selectedMetrics.includes(m) ? `${metricConfig[m].color}15` : 'transparent',
                  color: selectedMetrics.includes(m) ? metricConfig[m].color : 'hsl(var(--muted-foreground))',
                }}>
                {metricConfig[m].label}
              </button>
            ))}
          </div>
        )}

        <ResponsiveContainer width="100%" height={280}>
          {trendTab === 'multi' ? (
            <LineChart data={historicalData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="timestamp" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }} axisLine={false} tickLine={false} interval={5} />
            <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={40} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {selectedMetrics.map(m => (
                <Line key={m} type="monotone" dataKey={m} name={metricConfig[m].label}
                  stroke={metricConfig[m].color} strokeWidth={2} dot={false} animationDuration={1000} />
              ))}
            </LineChart>
          ) : (
          <AreaChart data={historicalData}>
            <defs>
              <linearGradient id={`grad-${trendTab}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={metricConfig[trendTab].color} stopOpacity={0.25} />
                <stop offset="100%" stopColor={metricConfig[trendTab].color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="timestamp" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }} axisLine={false} tickLine={false} interval={5} />
            <YAxis domain={metricConfig[trendTab].domain} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={40} />
            <Tooltip contentStyle={chartTooltipStyle} />
            {trendTab === 'frequency' && <ReferenceLine y={50} stroke="hsl(var(--primary) / 0.3)" strokeDasharray="5 5" label={{ value: '50 Hz target', fill: 'hsl(var(--muted-foreground))', fontSize: 10, position: 'right' }} />}
            <Area type="monotone" dataKey={trendTab} stroke={metricConfig[trendTab].color}
              strokeWidth={2} fill={`url(#grad-${trendTab})`} animationDuration={1000} />
          </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Section 2: Two columns — Maintenance Log + Fuel Analytics */}
      <div className="grid grid-cols-2 gap-4">
        {/* Maintenance Log */}
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Wrench size={16} className="text-warning" />
              <div className="text-[15px] font-medium text-foreground">Maintenance log</div>
            </div>
            <div className="flex items-center gap-3">
              {pendingCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-warning/15 text-warning">
                  {pendingCount} pending
                </span>
              )}
            </div>
          </div>

          {/* Summary tiles */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="card-inner p-3 text-center">
              <div className="text-[10px] text-muted-foreground">Total records</div>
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

          {/* Records list */}
          <div className="max-h-[380px] overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--border)) transparent' }}>
            {maintenanceRecords.length > 0 ? maintenanceRecords.map(r => (
              <MaintenanceRow key={r.id} record={r} />
            )) : (
              <div className="text-[12px] text-muted-foreground text-center py-8">No maintenance records</div>
            )}
          </div>
        </div>

        {/* Fuel Analytics */}
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Fuel size={16} className="text-primary" />
              <div className="text-[15px] font-medium text-foreground">Fuel consumption analytics</div>
            </div>
            <div className="text-[11px] text-muted-foreground">This week</div>
          </div>

          {/* KPI tiles */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            {[
              { label: 'Total consumed', value: `${totalConsumed} L`, color: 'hsl(var(--primary))' },
              { label: 'Avg rate', value: `${avgConsumption} L/hr`, color: 'hsl(var(--info))' },
              { label: 'Runtime', value: `${totalRuntime.toFixed(0)} hrs`, color: 'hsl(var(--warning))' },
              { label: 'Current level', value: `${unit.fuelPct}%`, color: unit.fuelPct > 50 ? 'hsl(var(--primary))' : unit.fuelPct > 25 ? 'hsl(var(--warning))' : 'hsl(var(--destructive))' },
            ].map(k => (
              <div key={k.label} className="card-inner p-2.5 text-center">
                <div className="text-[9px] text-muted-foreground">{k.label}</div>
                <div className="text-[14px] font-medium" style={{ color: k.color }}>{k.value}</div>
              </div>
            ))}
          </div>

          {/* Consumption bar chart */}
          <div className="mb-4">
            <div className="label-upper mb-2">Daily consumption & refills</div>
            <ResponsiveContainer width="100%" height={180}>
            <ComposedChart data={fuelRecords}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="consumed" name="Consumed (L)" fill="hsl(var(--destructive))" opacity={0.6} radius={[4, 4, 0, 0]} />
              <Bar dataKey="refilled" name="Refilled (L)" fill="hsl(var(--primary))" opacity={0.6} radius={[4, 4, 0, 0]} />
            </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Fuel level trend */}
          <div>
            <div className="label-upper mb-2">Tank level trend (%)</div>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={fuelRecords}>
                <defs>
                  <linearGradient id="fuelLevelGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <ReferenceLine y={25} stroke="hsl(var(--destructive))" strokeDasharray="4 4" label={{ value: 'Refuel threshold', fill: 'hsl(var(--destructive))', fontSize: 9, position: 'right' }} />
                <Area type="monotone" dataKey="level" name="Level (%)" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#fuelLevelGrad)" animationDuration={1000} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GensetDetailView;
