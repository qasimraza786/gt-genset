import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import ExportToolbar from '@/components/reports/ExportToolbar';
import VirtualTable from '@/components/reports/VirtualTable';
import { gensets, type GensetUnit } from '@/data/gensets';
import { useCurrency } from '@/contexts/CurrencyContext';
import { getLoadColor, getFuelColor, getCoolantColor } from '@/lib/thresholds';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, ScatterChart, Scatter, ReferenceLine } from 'recharts';
import {
  MapPin, Cpu, Settings2, Calendar, User, Bell, FileText, MessageCircle, Wrench,
  Activity, Fuel, Zap, Clock, Thermometer, Droplets, Battery, Gauge, TrendingUp, TrendingDown, AlertTriangle, Power
} from 'lucide-react';
import { format } from 'date-fns';

const chartTooltipStyle = {
  backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))',
  borderRadius: 12, fontSize: 12, color: 'hsl(var(--foreground))',
};

function HealthScore({ score }: { score: number }) {
  const color = score >= 80 ? 'text-primary' : score >= 50 ? 'text-warning' : 'text-destructive';
  const bg = score >= 80 ? 'bg-primary/10' : score >= 50 ? 'bg-warning/10' : 'bg-destructive/10';
  return (
    <div className={`${bg} rounded-xl p-5`}>
      <div className="flex items-baseline gap-3">
        <span className={`text-[56px] font-bold leading-none ${color}`}>{score}</span>
        <span className="text-[16px] text-muted-foreground">/100</span>
      </div>
    </div>
  );
}

function KpiCell({ label, value, icon: Icon, color, sparkData, delta }: {
  label: string; value: string; icon: any; color?: string; sparkData?: number[]; delta?: number;
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-3.5 space-y-1">
      <div className="flex items-center gap-1.5">
        <Icon size={13} className="text-muted-foreground" />
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-[18px] font-bold" style={{ color: color || 'hsl(var(--foreground))' }}>{value}</span>
        {delta !== undefined && (
          <span className={`text-[10px] font-medium flex items-center gap-0.5 ${delta >= 0 ? 'text-primary' : 'text-destructive'}`}>
            {delta >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {Math.abs(delta).toFixed(1)}%
          </span>
        )}
      </div>
      {sparkData && (
        <div className="h-6">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparkData.map((v, i) => ({ v, i }))}>
              <Area type="monotone" dataKey="v" stroke="hsl(var(--primary))" strokeWidth={1.5} fill="hsl(var(--primary)/0.1)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default function AssetDeepDive() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const unit = gensets.find(g => g.id === id) || gensets[0];
  const { formatCurrencyCompact, currencySymbol } = useCurrency();

  const healthScore = useMemo(() => {
    let score = 100;
    score -= unit.activeAlarms.length * 8;
    if (unit.hoursToService < 0) score -= 15;
    if (unit.fuelPct < 20) score -= 10;
    if (unit.numberOfFailedStarts > 5) score -= 10;
    return Math.max(0, Math.min(100, score));
  }, [unit]);

  const healthExplanation = useMemo(() => {
    const reasons: string[] = [];
    if (unit.activeAlarms.length > 0) reasons.push(`${unit.activeAlarms.length} unresolved alarms`);
    if (unit.hoursToService < 0) reasons.push(`service overdue by ${Math.abs(unit.hoursToService)}h`);
    if (unit.fuelPct < 20) reasons.push(`fuel critically low at ${unit.fuelPct}%`);
    if (unit.numberOfFailedStarts > 5) reasons.push(`${unit.numberOfFailedStarts} failed starts`);
    return reasons.length > 0 ? `Score ${healthScore} — degraded due to ${reasons.join(', ')}.` : `Score ${healthScore} — all systems nominal.`;
  }, [unit, healthScore]);

  const timelineData = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    running: Math.random() > 0.3 ? Math.round(4 + Math.random() * 16) : 0,
    standby: Math.round(Math.random() * 8),
    alarm: Math.random() > 0.85 ? 1 : 0,
  }));

  const tankData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    level: Math.max(20, 80 - i * 2.5 + Math.random() * 5),
  }));

  const consumptionData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    lph: unit.status === 'Running' ? +(unit.avgConsumptionRate + (Math.random() - 0.5) * 8).toFixed(1) : 0,
  }));

  const efficiencyScatter = Array.from({ length: 20 }, () => ({
    load: Math.round(30 + Math.random() * 70),
    lpkwh: +(0.2 + Math.random() * 0.15).toFixed(3),
  }));

  const spark = (base: number) => Array.from({ length: 12 }, () => base + (Math.random() - 0.5) * base * 0.2);

  const eventLog = [
    ...unit.activeAlarms.map(a => ({ ts: a.timestamp, type: 'Alarm' as const, desc: `[${a.code}] ${a.description}`, severity: a.severity, user: '' })),
    { ts: unit.lastRefillDate, type: 'Refuel' as const, desc: `${unit.lastRefillLitres}L delivered`, severity: '' as any, user: '' },
    { ts: unit.lastServiceDate, type: 'Service' as const, desc: 'Scheduled service completed', severity: '' as any, user: 'Tech-AK' },
    { ts: '12/04/2026 09:15', type: 'Command' as const, desc: 'Remote Start issued', severity: '' as any, user: 'Ahmed Khan' },
    { ts: '12/04/2026 06:30', type: 'Utility' as const, desc: 'Mains power lost — genset auto-started', severity: '' as any, user: '' },
  ];

  const [filterChip, setFilterChip] = [['All', 'Alarms', 'Service', 'Refuels', 'Commands', 'Utility Events'] as const, null!][0] as any;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Reports" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto pb-20" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
          <div className="p-6 space-y-5">

            {/* SECTION 1: Identity Card */}
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Cpu size={28} className="text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-xl font-bold text-foreground">{unit.id}</h1>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${unit.status === 'Running' ? 'badge-running' : unit.status === 'Standby' ? 'badge-standby' : 'badge-fault'}`}>
                        {unit.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-[12px] text-muted-foreground">
                      <span className="flex items-center gap-1"><MapPin size={12} /> {unit.site}</span>
                      <span className="flex items-center gap-1"><Settings2 size={12} /> {unit.controllerModel}</span>
                      <span>{unit.ratedKW} kW · {unit.engine}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => navigate(`/asset/${unit.id}/control`)}
                    className="px-3 py-2 rounded-lg bg-green-600 text-white text-[12px] font-medium hover:bg-green-700 transition-colors flex items-center gap-1.5 shadow-sm">
                    <Power size={13} /> Remote Control
                  </button>
                  <button className="px-3 py-2 rounded-lg bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90 transition-colors flex items-center gap-1.5">
                    <Wrench size={13} /> Schedule Service
                  </button>
                  <button className="px-3 py-2 rounded-lg bg-secondary text-foreground text-[12px] font-medium border border-border hover:bg-secondary/80 transition-colors flex items-center gap-1.5">
                    <FileText size={13} /> Generate PDF
                  </button>
                  <button className="px-3 py-2 rounded-lg bg-secondary text-foreground text-[12px] font-medium border border-border hover:bg-secondary/80 transition-colors flex items-center gap-1.5">
                    <MessageCircle size={13} /> WhatsApp
                  </button>
                  {unit.activeAlarms.length > 0 && (
                    <button className="px-3 py-2 rounded-lg bg-destructive/10 text-destructive text-[12px] font-medium border border-destructive/20 hover:bg-destructive/20 transition-colors flex items-center gap-1.5">
                      <Bell size={13} /> Acknowledge ({unit.activeAlarms.length})
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* SECTION 2: Health Score */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              <HealthScore score={healthScore} />
              <div className="lg:col-span-3 bg-card border border-border rounded-xl p-5 flex items-center">
                <p className="text-[14px] text-muted-foreground leading-relaxed">{healthExplanation}</p>
              </div>
            </div>

            {/* SECTION 3: Activity Timeline */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-[13px] font-semibold text-foreground mb-3">30-Day Activity Timeline</h3>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Area type="monotone" dataKey="running" stackId="1" stroke="hsl(var(--primary))" fill="hsl(var(--primary)/0.3)" name="Running (hrs)" />
                  <Area type="monotone" dataKey="standby" stackId="1" stroke="hsl(var(--muted-foreground))" fill="hsl(var(--muted)/0.5)" name="Standby (hrs)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* SECTION 4: KPI Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              <KpiCell label="Run Hours" value={unit.runHours.toLocaleString()} icon={Clock} sparkData={spark(unit.runHours)} delta={2.4} />
              <KpiCell label="Standby Hours" value={Math.round(8760 - unit.runHours).toLocaleString()} icon={Clock} delta={-1.2} />
              <KpiCell label="Starts" value={unit.engineStarts.toLocaleString()} icon={Activity} delta={5.3} />
              <KpiCell label="Start Success" value={`${Math.round(((unit.engineStarts - unit.numberOfFailedStarts) / unit.engineStarts) * 100)}%`} icon={Activity}
                color={unit.numberOfFailedStarts > 5 ? 'hsl(var(--warning))' : 'hsl(var(--primary))'} delta={-0.8} />
              <KpiCell label="kWh Generated" value={(unit.totalEnergyKWh / 1000).toFixed(0) + 'k'} icon={Zap} sparkData={spark(unit.totalEnergyKWh / 1000)} delta={3.1} />
              <KpiCell label="Avg Load" value={`${unit.engineLoad}%`} icon={Gauge} color={getLoadColor(unit.engineLoad)} delta={1.5} />
              <KpiCell label="Peak Load" value={`${Math.min(100, unit.engineLoad + 12)}%`} icon={Gauge} />
              <KpiCell label="Fuel Consumed" value={`${(unit.totalFuelUsed / 1000).toFixed(0)}k L`} icon={Fuel} delta={-2.8} />
              <KpiCell label="L/kWh" value={unit.totalEnergyKWh > 0 ? (unit.totalFuelUsed / unit.totalEnergyKWh).toFixed(3) : '—'} icon={Droplets} />
              <KpiCell label="Alarms" value={unit.activeAlarms.length.toString()} icon={AlertTriangle}
                color={unit.activeAlarms.length > 0 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'} />
              <KpiCell label="Fuel Level" value={`${unit.fuelPct}%`} icon={Fuel} color={getFuelColor(unit.fuelPct)} />
              <KpiCell label="Hrs to Service" value={unit.hoursToService > 0 ? `${unit.hoursToService}h` : `${Math.abs(unit.hoursToService)}h overdue`} icon={Wrench}
                color={unit.hoursToService < 0 ? 'hsl(var(--destructive))' : unit.hoursToService < 100 ? 'hsl(var(--warning))' : 'hsl(var(--primary))'} />
            </div>

            {/* SECTION 5: Fuel Intelligence */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-[13px] font-semibold text-foreground mb-3">Tank Level Trend</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={tankData}>
                    <defs>
                      <linearGradient id="tankGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="hour" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }} interval={3} />
                    <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} domain={[0, 100]} />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Area type="monotone" dataKey="level" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#tankGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-[13px] font-semibold text-foreground mb-3">Consumption Rate (L/h)</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={consumptionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="hour" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }} interval={3} />
                    <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Line type="monotone" dataKey="lph" stroke="hsl(var(--warning))" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-[13px] font-semibold text-foreground mb-3">Efficiency Scatter (L/kWh vs Load)</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="load" name="Load %" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                    <YAxis dataKey="lpkwh" name="L/kWh" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <ReferenceLine y={0.27} stroke="hsl(var(--warning))" strokeDasharray="6 3" />
                    <Scatter data={efficiencyScatter} fill="hsl(var(--primary))" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* SECTION 6: Event Log */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-[13px] font-semibold text-foreground mb-3">Event Log</h3>
              <div className="flex gap-1.5 mb-3">
                {['All', 'Alarms', 'Service', 'Refuels', 'Commands', 'Utility Events'].map(c => (
                  <button key={c} className="px-3 py-1.5 rounded-full text-[11px] bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground border border-border transition-colors">
                    {c}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                {eventLog.map((ev, i) => (
                  <div key={i} className="flex items-start gap-3 py-2.5 border-b border-border/30 last:border-0">
                    <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                      ev.type === 'Alarm' ? 'bg-destructive' : ev.type === 'Service' ? 'bg-info' : ev.type === 'Refuel' ? 'bg-warning' : ev.type === 'Command' ? 'bg-purple' : 'bg-muted-foreground'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-muted-foreground">{ev.ts}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                          ev.type === 'Alarm' ? 'bg-destructive/10 text-destructive' : 'bg-secondary text-muted-foreground'
                        }`}>{ev.type}</span>
                      </div>
                      <p className="text-[12px] text-foreground mt-0.5">{ev.desc}</p>
                      {ev.user && <span className="text-[10px] text-muted-foreground">by {ev.user}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
        <ExportToolbar reportName={`${unit.id} Deep Dive`} />
      </main>
    </div>
  );
}
