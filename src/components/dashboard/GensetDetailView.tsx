import { useMemo, useState } from 'react';
import { ArrowLeft, Wrench, Fuel, TrendingUp, Clock, DollarSign, AlertTriangle, CheckCircle2, Loader2, ChevronDown, ChevronUp,
  Zap, Thermometer, Gauge, Battery, Activity, Wind, Settings, PlugZap, Droplets, CircleDot, Power, Radio, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  AreaChart, Area, BarChart, Bar, ComposedChart, ReferenceLine, Cell } from 'recharts';
import { GensetUnit, PhaseData } from '@/data/gensets';
import { getHistoricalData, getMaintenanceRecords, getFuelRecords, MaintenanceRecord } from '@/data/gensetDetail';
import StatusBadge from './StatusBadge';
import KpiSelector from './KpiSelector';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { getCoolantColor, getOilPressureColor, getLoadColor, getFuelColor, getFrequencyColor, getPfColor, getFilterColor } from '@/lib/thresholds';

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

// === Arc Gauge SVG ===
const DetailArcGauge = ({ value, min, max, label, unit: u, color, size = 140 }: {
  value: number; min: number; max: number; label: string; unit: string; color: string; size?: number;
}) => {
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const r = 50, cx = 60, cy = 60;
  const startAngle = -225, endAngle = 45;
  const totalAngle = endAngle - startAngle;
  const currentAngle = startAngle + pct * totalAngle;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const arcPath = (from: number, to: number) => {
    const x1 = cx + r * Math.cos(toRad(from));
    const y1 = cy + r * Math.sin(toRad(from));
    const x2 = cx + r * Math.cos(toRad(to));
    const y2 = cy + r * Math.sin(toRad(to));
    const large = to - from > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  };
  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size * 0.8} viewBox="0 0 120 100">
        <path d={arcPath(startAngle, endAngle)} fill="none" stroke="hsl(var(--border))" strokeWidth="8" strokeLinecap="round" />
        {pct > 0 && <path d={arcPath(startAngle, currentAngle)} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" />}
        <text x="60" y="58" textAnchor="middle" fill={color} fontSize="22" fontWeight="700">{value}</text>
        <text x="60" y="74" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="10">{u}</text>
      </svg>
      <div className="text-[11px] font-medium text-muted-foreground -mt-1">{label}</div>
    </div>
  );
};

// === Metric Tile ===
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
  const color = getFuelColor(pct);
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

// === Filter Status Bar ===
const FilterStatusBar = ({ label, pct }: { label: string; pct: number }) => {
  const color = getFilterColor(pct);
  return (
    <div>
      <div className="flex justify-between text-[11px] mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold" style={{ color }}>{pct}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
};

// === Service Countdown Ring ===
const ServiceCountdownRing = ({ hoursToService, interval }: { hoursToService: number; interval: number }) => {
  const pct = Math.max(0, Math.min(100, ((interval - Math.max(0, hoursToService)) / interval) * 100));
  const overdue = hoursToService <= 0;
  const color = overdue ? 'hsl(var(--destructive))' : hoursToService < 100 ? 'hsl(var(--warning))' : 'hsl(var(--primary))';
  const r = 44, c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <div className="flex flex-col items-center">
      <svg width="120" height="120" viewBox="0 0 110 110">
        <circle cx="55" cy="55" r={r} fill="none" stroke="hsl(var(--border))" strokeWidth="8" />
        <circle cx="55" cy="55" r={r} fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
          transform="rotate(-90 55 55)" style={{ transition: 'stroke-dashoffset 1s ease' }} />
        <text x="55" y="50" textAnchor="middle" fill={color} fontSize="18" fontWeight="700">
          {overdue ? 'OVR' : hoursToService}
        </text>
        <text x="55" y="66" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="9">
          {overdue ? `${Math.abs(hoursToService)} hrs overdue` : 'hrs left'}
        </text>
      </svg>
    </div>
  );
};

// === Sparkline for Engine tab ===
const Sparkline = ({ data, dataKey, color, height = 40 }: { data: any[]; dataKey: string; color: string; height?: number }) => (
  <ResponsiveContainer width="100%" height={height}>
    <AreaChart data={data}>
      <defs>
        <linearGradient id={`spark-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.3} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={1.5} fill={`url(#spark-${dataKey})`} dot={false} />
    </AreaChart>
  </ResponsiveContainer>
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
  const navigate = useNavigate();
  const historicalData = useMemo(() => getHistoricalData(unit.id), [unit.id]);
  const maintenanceRecords = useMemo(() => getMaintenanceRecords(unit.id), [unit.id]);
  const fuelRecords = useMemo(() => getFuelRecords(unit.id), [unit.id]);

  const isRunning = unit.status === 'Running';
  const estRuntime = unit.consumptionRate > 0 ? (unit.fuelLitres / unit.consumptionRate).toFixed(1) : '—';
  const dailyCost = isRunning ? Math.round(unit.consumptionRate * 24 * unit.fuelCostPerLitre) : 0;

  const totalConsumed = fuelRecords.reduce((s, f) => s + f.consumed, 0);
  const totalRuntime = fuelRecords.reduce((s, f) => s + f.runtime, 0);

  // Generate sparkline data for engine tab (simulated 60-min history)
  const sparkData = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      t: i,
      coolant: isRunning ? unit.coolantTemp + (Math.random() - 0.5) * 6 : unit.coolantTemp,
      oilP: isRunning ? unit.oilPressure + (Math.random() - 0.5) * 0.8 : unit.oilPressure,
      oilT: isRunning ? unit.oilTemp + (Math.random() - 0.5) * 8 : unit.oilTemp,
      battery: unit.batteryVoltage + (Math.random() - 0.5) * 0.6,
      load: isRunning ? unit.engineLoad + (Math.random() - 0.5) * 10 : 0,
      rpm: isRunning ? unit.rpm + (Math.random() - 0.5) * 20 : 0,
    }));
  }, [unit.id, isRunning]);

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 rounded-lg hover:bg-secondary/50 transition-colors text-muted-foreground hover:text-foreground">
            <ArrowLeft size={20} />
          </button>
          <span className="text-[18px] font-semibold text-foreground">{unit.id}</span>
          <StatusBadge status={unit.status} pulse={isRunning} />
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-secondary text-secondary-foreground">{unit.controllerMode}</span>
          {unit.activeAlarms.length > 0 && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-destructive/10 text-destructive">
              <AlertTriangle size={11} /> {unit.activeAlarms.length} alarm{unit.activeAlarms.length > 1 ? 's' : ''}
            </span>
          )}
          <div className="ml-auto text-[10px] text-muted-foreground">Last: {unit.lastUpdate}</div>
        </div>
        <KpiSelector unit={unit} />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full justify-start bg-card/50 border border-border rounded-xl h-auto p-1.5 gap-1">
          {[
            { value: 'overview', label: 'Overview', icon: Gauge },
            { value: 'electrical', label: 'Electrical', icon: Zap },
            { value: 'fuel', label: 'Fuel', icon: Fuel },
            { value: 'engine', label: 'Engine', icon: Settings },
            { value: 'maintenance', label: 'Maintenance', icon: Wrench },
            { value: 'control', label: 'Control', icon: Shield },
          ].map(t => (
            <TabsTrigger key={t.value} value={t.value}
              className="flex items-center gap-2 px-5 py-2.5 text-[12px] font-semibold rounded-lg border border-transparent transition-all
                data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:border-primary data-[state=active]:shadow-md
                text-muted-foreground hover:text-foreground hover:bg-secondary/60">
              <t.icon size={15} /> {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* ===== OVERVIEW TAB ===== */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          {/* Alarm banner */}
          {unit.activeAlarms.length > 0 && (
            <div className="p-3 rounded-xl border border-destructive/30 bg-destructive/5">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle size={16} className="text-destructive" />
                <span className="text-[13px] font-semibold text-destructive">Active Alarms ({unit.activeAlarms.length})</span>
              </div>
              <div className="space-y-1.5">
                {unit.activeAlarms.map((a, i) => (
                  <div key={i} className="flex items-center gap-3 text-[11px]">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      a.severity === 'Critical' ? 'bg-destructive/20 text-destructive' :
                      a.severity === 'High' ? 'bg-warning/20 text-warning' : 'bg-muted text-muted-foreground'
                    }`}>{a.severity}</span>
                    <span className="font-mono text-muted-foreground">{a.code}</span>
                    <span className="text-foreground">{a.description}</span>
                    <span className="ml-auto text-muted-foreground">{a.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4 Arc Gauges */}
          <div className="grid grid-cols-4 gap-6">
            <div className="card-surface p-4 flex flex-col items-center">
              <DetailArcGauge value={unit.engineLoad} min={0} max={100} label="Engine Load" unit="%" color={getLoadColor(unit.engineLoad)} />
            </div>
            <div className="card-surface p-4 flex flex-col items-center">
              <DetailArcGauge value={unit.fuelPct} min={0} max={100} label="Fuel Level" unit="%" color={getFuelColor(unit.fuelPct)} />
            </div>
            <div className="card-surface p-4 flex flex-col items-center">
              <DetailArcGauge value={unit.coolantTemp} min={0} max={120} label="Coolant Temp" unit="°C" color={getCoolantColor(unit.coolantTemp)} />
            </div>
            <div className="card-surface p-4 flex flex-col items-center">
              <DetailArcGauge value={parseFloat((unit.oilPressure * 100).toFixed(0))} min={0} max={700} label="Oil Pressure" unit="kPa" color={getOilPressureColor(unit.oilPressure)} />
            </div>
          </div>

          {/* Key metrics summary */}
          <div className="grid grid-cols-6 gap-3">
            <MetricTile label="Power" value={unit.powerKW} unit="kW" icon={Zap} color="hsl(var(--primary))" />
            <MetricTile label="Frequency" value={unit.frequency} unit="Hz" icon={Activity} color={getFrequencyColor(unit.frequency)} />
            <MetricTile label="Voltage" value={unit.voltage} unit="V" icon={Zap} color="hsl(var(--info))" />
            <MetricTile label="Power Factor" value={unit.powerFactor} icon={CircleDot} color={getPfColor(unit.powerFactor)} />
            <MetricTile label="RPM" value={unit.rpm} unit="rpm" icon={Gauge} color={isRunning ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} />
            <MetricTile label="Run Hours" value={unit.runHours.toLocaleString()} unit="hrs" icon={Clock} />
          </div>

          {/* Remote Control Quick Access */}
          <div className="card-surface p-4 flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold text-foreground">Remote Control Panel</div>
              <div className="text-[11px] text-muted-foreground">Start/stop engine, switch modes, monitor breaker transfer live</div>
            </div>
            <button onClick={() => navigate(`/asset/${unit.id}/control`)}
              className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-[12px] font-semibold hover:bg-primary/90 transition-colors flex items-center gap-1.5 shrink-0">
              <Power size={14} /> Open Control Panel
            </button>
          </div>
        </TabsContent>

        {/* ===== ELECTRICAL TAB ===== */}
        <TabsContent value="electrical" className="space-y-4 mt-4">
          {/* 3-Phase grouped bar chart */}
          <div className="card-surface p-5">
            <div className="label-upper mb-3">3-Phase Voltage & Current</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={[
                { phase: 'L1', voltage: unit.phaseL1.voltage, current: unit.phaseL1.current },
                { phase: 'L2', voltage: unit.phaseL2.voltage, current: unit.phaseL2.current },
                { phase: 'L3', voltage: unit.phaseL3.voltage, current: unit.phaseL3.current },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="phase" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis yAxisId="v" orientation="left" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} label={{ value: 'V', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                <YAxis yAxisId="a" orientation="right" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} label={{ value: 'A', angle: 90, position: 'insideRight', fontSize: 10 }} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar yAxisId="v" dataKey="voltage" name="Voltage (V)" fill="#EF4444" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="a" dataKey="current" name="Current (A)" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Frequency & PF gauges + kWh counter */}
          <div className="grid grid-cols-3 gap-4">
            <div className="card-surface p-5 flex flex-col items-center">
              <DetailArcGauge value={unit.frequency} min={48} max={52} label="Frequency" unit="Hz" color={getFrequencyColor(unit.frequency)} size={160} />
              <div className="text-[10px] text-muted-foreground mt-1">Green band: 49.5–50.5 Hz</div>
            </div>
            <div className="card-surface p-5 flex flex-col items-center">
              <DetailArcGauge value={unit.powerFactor} min={0.7} max={1.0} label="Power Factor" unit="" color={getPfColor(unit.powerFactor)} size={160} />
              <div className="text-[10px] text-muted-foreground mt-1">Green band: 0.9–1.0</div>
            </div>
            <div className="card-surface p-5">
              <div className="label-upper mb-3">Energy Counter</div>
              <div className="space-y-4">
                <div>
                  <div className="text-[10px] text-muted-foreground">Total kWh</div>
                  <div className="text-[28px] font-bold text-primary font-mono">{unit.totalEnergyKWh.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground">Total kVAh</div>
                  <div className="text-[20px] font-semibold text-info font-mono">{unit.totalRunEnergyKVAh.toLocaleString()}</div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <MetricTile label="kW" value={unit.powerKW} icon={Zap} color="hsl(var(--primary))" />
                  <MetricTile label="kVAR" value={unit.powerKVAR} icon={Activity} color="hsl(var(--warning))" />
                </div>
              </div>
            </div>
          </div>

          {/* Line voltages + Mains */}
          <div className="grid grid-cols-2 gap-4">
            <div className="card-surface p-4">
              <div className="label-upper mb-3">Line-to-Line Voltages</div>
              <div className="space-y-3">
                {[
                  { label: 'L1-L2', value: unit.lineVoltageL1L2 },
                  { label: 'L2-L3', value: unit.lineVoltageL2L3 },
                  { label: 'L3-L1', value: unit.lineVoltageL3L1 },
                ].map(lv => (
                  <div key={lv.label} className="flex items-center justify-between">
                    <span className="text-[12px] text-muted-foreground">{lv.label}</span>
                    <span className="text-[16px] font-semibold text-foreground">{lv.value} V</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card-surface p-4">
              <div className="flex items-center gap-2 mb-3">
                <PlugZap size={14} className="text-info" />
                <span className="label-upper">Mains Supply</span>
                <span className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-medium ${unit.mains.available ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
                  {unit.mains.available ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                <MetricTile label="L1" value={unit.mains.voltageL1} unit="V" />
                <MetricTile label="L2" value={unit.mains.voltageL2} unit="V" />
                <MetricTile label="L3" value={unit.mains.voltageL3} unit="V" />
                <MetricTile label="Freq" value={unit.mains.frequency} unit="Hz" />
              </div>
            </div>
          </div>

          {/* Remote Control Quick Access */}
          <div className="card-surface p-4 flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold text-foreground">Remote Control Panel</div>
              <div className="text-[11px] text-muted-foreground">Start/stop engine, switch modes, monitor breaker transfer live</div>
            </div>
            <button onClick={() => navigate(`/asset/${unit.id}/control`)}
              className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-[12px] font-semibold hover:bg-primary/90 transition-colors flex items-center gap-1.5 shrink-0">
              <Power size={14} /> Open Control Panel
            </button>
          </div>
        </TabsContent>

        {/* ===== FUEL TAB ===== */}
        <TabsContent value="fuel" className="space-y-4 mt-4">
          {/* Theft banner */}
          {fuelRecords.some(f => f.anomaly) && (
            <div className="flex items-center gap-3 p-3 rounded-xl border border-destructive/30 bg-destructive/5">
              <AlertTriangle size={16} className="text-destructive" />
              <span className="text-[13px] font-semibold text-destructive">
                {fuelRecords.filter(f => f.anomaly).length} fuel anomal{fuelRecords.filter(f => f.anomaly).length > 1 ? 'ies' : 'y'} detected — possible theft
              </span>
            </div>
          )}

          {/* Gauge + KPIs */}
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-3 card-surface p-5 flex flex-col items-center justify-center">
              <div className="label-upper mb-2">Tank Status</div>
              <FuelGaugeRing pct={unit.fuelPct} litres={unit.fuelLitres} capacity={unit.tankCapacity} />
              <div className="mt-3 w-full space-y-1.5 text-[10px]">
                <div className="flex justify-between"><span className="text-muted-foreground">Capacity</span><span className="text-foreground font-medium">{unit.tankCapacity} L</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Est. Runtime</span><span className="text-foreground font-medium">{estRuntime} hrs</span></div>
              </div>
            </div>
            <div className="col-span-9 grid grid-cols-3 gap-3">
              <MetricTile label="Burn Rate" value={unit.consumptionRate} unit="L/hr" icon={Droplets} color="hsl(var(--destructive))" />
              <MetricTile label="Avg Rate" value={unit.avgConsumptionRate} unit="L/hr" icon={Activity} color="hsl(var(--info))" />
              <MetricTile label="SFC" value={unit.specificFuelConsumption} unit="g/kWh" icon={Gauge} />
              <MetricTile label="Efficiency" value={unit.fuelEfficiency} unit="kWh/L" icon={TrendingUp} color="hsl(var(--primary))" />
              <MetricTile label="Lifetime Used" value={`${(unit.totalFuelUsed / 1000).toFixed(0)}k`} unit="L" icon={Fuel} />
              <MetricTile label="Daily Cost" value={dailyCost > 0 ? `${(dailyCost / 1000).toFixed(0)}K` : '—'} unit="CDF" icon={DollarSign} color="hsl(var(--warning))" />
            </div>
          </div>

          {/* 3-chart system */}
          <div className="grid grid-cols-3 gap-4">
            <div className="card-surface p-4">
              <div className="label-upper mb-3">Tank Level Trend</div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={fuelRecords}>
                  <defs>
                    <linearGradient id="fuelGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={30} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <ReferenceLine y={25} stroke="hsl(var(--destructive))" strokeDasharray="4 4" />
                  <Area type="monotone" dataKey="expectedLevel" name="Expected" stroke="hsl(var(--warning))" strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
                  <Area type="monotone" dataKey="level" name="Actual" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#fuelGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="card-surface p-4">
              <div className="label-upper mb-3">Consumption vs Refills</div>
              <ResponsiveContainer width="100%" height={200}>
                <ComposedChart data={fuelRecords}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="consumed" name="Consumed" fill="hsl(var(--destructive))" opacity={0.7} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="refilled" name="Refilled" fill="hsl(var(--primary))" opacity={0.7} radius={[4, 4, 0, 0]} />
                  <Line type="monotone" dataKey="avgRate" name="Avg Rate" stroke="hsl(var(--warning))" strokeWidth={2} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="card-surface p-4">
              <div className="label-upper mb-3">Efficiency Scatter</div>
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
        </TabsContent>

        {/* ===== ENGINE TAB ===== */}
        <TabsContent value="engine" className="space-y-4 mt-4">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Coolant Temp', value: unit.coolantTemp, unit: '°C', icon: Thermometer, color: getCoolantColor(unit.coolantTemp), dataKey: 'coolant', sparkColor: '#EF4444' },
              { label: 'Oil Pressure', value: unit.oilPressure, unit: 'bar', icon: Droplets, color: getOilPressureColor(unit.oilPressure), dataKey: 'oilP', sparkColor: '#7C6DED' },
              { label: 'Oil Temp', value: unit.oilTemp, unit: '°C', icon: Thermometer, color: unit.oilTemp > 110 ? 'hsl(var(--destructive))' : 'hsl(var(--foreground))', dataKey: 'oilT', sparkColor: '#F5A623' },
              { label: 'Battery', value: unit.batteryVoltage, unit: 'V', icon: Battery, color: unit.batteryVoltage < 24.5 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))', dataKey: 'battery', sparkColor: '#3B82F6' },
              { label: 'Engine Hours', value: unit.runHours.toLocaleString(), unit: 'hrs', icon: Clock, color: 'hsl(var(--foreground))', dataKey: 'load', sparkColor: '#00C896' },
              { label: 'Starts / Failed', value: `${unit.engineStarts} / ${unit.numberOfFailedStarts}`, unit: '', icon: Power, color: unit.numberOfFailedStarts > 5 ? 'hsl(var(--warning))' : 'hsl(var(--foreground))', dataKey: 'rpm', sparkColor: '#F59E0B' },
            ].map((m, i) => (
              <div key={i} className="card-surface p-4">
                <div className="flex items-center gap-2 mb-2">
                  <m.icon size={14} style={{ color: m.color }} />
                  <span className="text-[11px] text-muted-foreground uppercase tracking-wider">{m.label}</span>
                </div>
                <div className="text-[24px] font-bold mb-2" style={{ color: m.color }}>
                  {m.value}<span className="text-[12px] font-normal text-muted-foreground ml-1">{m.unit}</span>
                </div>
                <Sparkline data={sparkData} dataKey={m.dataKey} color={m.sparkColor} height={45} />
              </div>
            ))}
          </div>

          {/* Additional engine metrics */}
          <div className="grid grid-cols-4 gap-3">
            <MetricTile label="Engine RPM" value={unit.rpm} unit="rpm" icon={Gauge} color={isRunning ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} />
            <MetricTile label="Engine Load" value={unit.engineLoad} unit="%" icon={Activity} color={getLoadColor(unit.engineLoad)} />
            <MetricTile label="Exhaust Temp" value={unit.exhaustTemp} unit="°C" icon={Thermometer} color={unit.exhaustTemp > 450 ? 'hsl(var(--destructive))' : 'hsl(var(--foreground))'} />
            <MetricTile label="Turbo Boost" value={unit.turboBoostPressure} unit="bar" icon={Wind} color="hsl(var(--info))" />
            <MetricTile label="Battery CCA" value={unit.batteryCCA} unit="A" icon={Battery} />
            <MetricTile label="Trip Hours" value={unit.engineHoursTrip.toFixed(1)} unit="hrs" icon={Clock} />
            <MetricTile label="Charge Alt" value={unit.chargeAltVoltage} unit="V" icon={Battery} color="hsl(var(--info))" />
            <MetricTile label="Intake Air" value={unit.intakeAirTemp} unit="°C" icon={Wind} />
          </div>

          {/* Controller info */}
          <div className="card-surface p-4">
            <div className="label-upper mb-3">Unit Information</div>
            <div className="grid grid-cols-4 gap-4 text-[12px]">
              {[
                { l: 'Controller', v: unit.controllerModel },
                { l: 'Engine', v: unit.engine },
                { l: 'Alternator', v: unit.alternator },
                { l: 'Serial No.', v: unit.serialNumber },
              ].map(i => (
                <div key={i.l}>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{i.l}</div>
                  <div className="text-foreground font-medium mt-0.5">{i.v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Remote Control Quick Access */}
          <div className="card-surface p-4 flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold text-foreground">Remote Control Panel</div>
              <div className="text-[11px] text-muted-foreground">Start/stop engine, switch modes, monitor breaker transfer live</div>
            </div>
            <button onClick={() => navigate(`/asset/${unit.id}/control`)}
              className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-[12px] font-semibold hover:bg-primary/90 transition-colors flex items-center gap-1.5 shrink-0">
              <Power size={14} /> Open Control Panel
            </button>
          </div>
        </TabsContent>

        {/* ===== MAINTENANCE TAB ===== */}
        <TabsContent value="maintenance" className="space-y-4 mt-4">
          <div className="grid grid-cols-12 gap-4">
            {/* Service Countdown + Filter Bars */}
            <div className="col-span-4 space-y-4">
              <div className="card-surface p-5 flex flex-col items-center">
                <div className="label-upper mb-3">Service Countdown</div>
                <ServiceCountdownRing hoursToService={unit.hoursToService} interval={unit.serviceIntervalHrs} />
                <div className="mt-3 w-full space-y-1 text-[10px]">
                  <div className="flex justify-between"><span className="text-muted-foreground">Interval</span><span className="text-foreground">{unit.serviceIntervalHrs} hrs</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Last Service</span><span className="text-foreground">{unit.lastServiceDate}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Next Service</span><span className="text-foreground">{unit.nextServiceDate}</span></div>
                </div>
              </div>

              <div className="card-surface p-5 space-y-3">
                <div className="label-upper mb-1">Filter & Fluid Status</div>
                <FilterStatusBar label="Air Filter" pct={unit.airFilterPct} />
                <FilterStatusBar label="Fuel Filter" pct={unit.fuelFilterPct} />
                <FilterStatusBar label="Oil Filter" pct={unit.oilFilterPct} />
                <FilterStatusBar label="Coolant Level" pct={unit.coolantLevelPct} />
              </div>
            </div>

            {/* Alarm Log + Maintenance records */}
            <div className="col-span-8 space-y-4">
              {/* Active alarms table */}
              {unit.activeAlarms.length > 0 && (
                <div className="card-surface p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle size={14} className="text-destructive" />
                    <span className="text-[13px] font-semibold text-foreground">Alarm Log</span>
                  </div>
                  <table className="w-full text-[11px]">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 text-muted-foreground font-medium">Code</th>
                        <th className="text-left py-2 text-muted-foreground font-medium">Description</th>
                        <th className="text-center py-2 text-muted-foreground font-medium">Severity</th>
                        <th className="text-right py-2 text-muted-foreground font-medium">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {unit.activeAlarms.map((a, i) => (
                        <tr key={i} className="border-b border-border/50">
                          <td className="py-2 font-mono font-medium text-foreground">{a.code}</td>
                          <td className="py-2 text-foreground">{a.description}</td>
                          <td className="py-2 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              a.severity === 'Critical' ? 'bg-destructive/15 text-destructive' :
                              a.severity === 'High' ? 'bg-warning/15 text-warning' : 'bg-muted text-muted-foreground'
                            }`}>{a.severity}</span>
                          </td>
                          <td className="py-2 text-right text-muted-foreground">{a.timestamp}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Maintenance log */}
              <div className="card-surface p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Wrench size={16} className="text-warning" />
                  <span className="text-[15px] font-medium text-foreground">Maintenance Log</span>
                </div>
                <div className="max-h-[400px] overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin' }}>
                  {maintenanceRecords.length > 0 ? maintenanceRecords.map(r => (
                    <MaintenanceRow key={r.id} record={r} />
                  )) : (
                    <div className="text-[12px] text-muted-foreground text-center py-8">No records</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ===== CONTROL TAB ===== */}
        <TabsContent value="control" className="mt-4">
          <div className="text-center py-8">
            <p className="text-muted-foreground text-[13px] mb-3">Remote control has moved to a dedicated page for enhanced safety.</p>
            <button onClick={() => navigate(`/asset/${unit.id}/control`)}
              className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-[13px] font-semibold hover:bg-primary/90 transition-colors">
              Open Remote Control →
            </button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default GensetDetailView;
