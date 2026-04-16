import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import DateRangePillBar, { type DateRangeValue, getRange } from '@/components/reports/DateRangePillBar';
import ReportHeader from '@/components/reports/ReportHeader';
import ExportToolbar from '@/components/reports/ExportToolbar';
import VirtualTable from '@/components/reports/VirtualTable';
import { gensets } from '@/data/gensets';
import { useCurrency } from '@/contexts/CurrencyContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area, ScatterChart, Scatter, Cell, ReferenceLine } from 'recharts';
import { Filter } from 'lucide-react';

const chartTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 12,
  fontSize: 12,
  color: 'hsl(var(--foreground))',
};

const reportMeta: Record<string, { title: string; headline: (g: typeof gensets) => string; unit: string; delta: number }> = {
  'runtime': { title: 'Runtime Report', headline: g => g.reduce((s, u) => s + u.runHours, 0).toLocaleString(), unit: 'total run hours', delta: 4.2 },
  'fuel-consumption': { title: 'Fuel Consumption', headline: g => (g.reduce((s, u) => s + u.totalFuelUsed, 0) / 1000).toFixed(0) + 'k', unit: 'litres consumed', delta: -2.8 },
  'fuel-theft': { title: 'Fuel Theft', headline: () => '1,247', unit: 'litres lost (confirmed)', delta: 12.5 },
  'refueling': { title: 'Refueling', headline: () => '34', unit: 'refills this period', delta: -5.1 },
  'start-stop': { title: 'Start/Stop Analysis', headline: () => '96.2%', unit: 'start success rate', delta: 1.4 },
  'load-profile': { title: 'Load Profile', headline: g => Math.round(g.filter(u => u.engineLoad > 0).reduce((s, u) => s + u.engineLoad, 0) / g.filter(u => u.engineLoad > 0).length).toString(), unit: '% avg load', delta: 3.1 },
  'power-quality': { title: 'Power Quality', headline: () => '2.4%', unit: 'time outside nominal', delta: -0.8 },
  'energy-output': { title: 'Energy Output', headline: g => (g.reduce((s, u) => s + u.totalEnergyKWh, 0) / 1000).toFixed(0) + 'k', unit: 'kWh generated', delta: 5.6 },
  'alarm': { title: 'Alarm Report', headline: () => '847', unit: 'hours MTBF', delta: -8.2 },
  'engine-health': { title: 'Engine Health', headline: () => '12%', unit: 'time in alarm range', delta: 3.4 },
  'battery-health': { title: 'Battery Health', headline: () => '584', unit: 'est. CCA average', delta: -2.1 },
  'service-maintenance': { title: 'Service / Maintenance', headline: () => '78%', unit: 'compliance rate', delta: -4.5 },
  'utility-outage': { title: 'Utility Outage', headline: () => '142', unit: 'total outage hours', delta: 18.3 },
  'cost-analysis': { title: 'Cost Analysis', headline: () => '$0.34', unit: 'cost per kWh', delta: -1.2 },
  'operator-actions': { title: 'Operator Actions', headline: () => '287', unit: 'commands logged', delta: 6.7 },
  'sla-availability': { title: 'SLA / Availability', headline: () => '97.8%', unit: 'availability', delta: 0.4 },
  'compliance': { title: 'Compliance', headline: () => '12', unit: 'days to nearest expiry', delta: -22.0 },
};

export default function ReportViewer() {
  const { reportType } = useParams<{ reportType: string }>();
  const { formatCurrencyCompact } = useCurrency();
  const meta = reportMeta[reportType || ''] || reportMeta['runtime'];

  const [dateRange, setDateRange] = useState<DateRangeValue>({ preset: '7d', ...getRange('7d'), compare: false, outageOnly: false, shift: 'all' });
  const [siteFilter, setSiteFilter] = useState('all');
  const [controllerFilter, setControllerFilter] = useState('all');

  const sites = useMemo(() => ['all', ...new Set(gensets.map(g => g.site))], []);
  const controllers = useMemo(() => ['all', ...new Set(gensets.map(g => g.controller))], []);

  const filtered = useMemo(() => {
    return gensets.filter(g => {
      if (siteFilter !== 'all' && g.site !== siteFilter) return false;
      if (controllerFilter !== 'all' && g.controller !== controllerFilter) return false;
      return true;
    });
  }, [siteFilter, controllerFilter]);

  const barData = filtered.map(g => ({
    name: g.id,
    value: reportType === 'runtime' ? g.runHours
      : reportType === 'fuel-consumption' ? g.totalFuelUsed
      : reportType === 'energy-output' ? g.totalEnergyKWh
      : reportType === 'load-profile' ? g.engineLoad
      : g.runHours,
    utilization: Math.round((g.runHours / 8760) * 100),
  }));

  const scatterData = filtered.filter(g => g.totalEnergyKWh > 0).map(g => ({
    name: g.id,
    x: g.totalEnergyKWh / 1000,
    y: g.totalFuelUsed / (g.totalEnergyKWh || 1),
  }));

  const trendData = Array.from({ length: 7 }, (_, i) => ({
    day: `Day ${i + 1}`,
    value: Math.round(1000 + Math.random() * 500),
    prev: Math.round(900 + Math.random() * 500),
  }));

  const tableColumns = [
    { key: 'id', label: 'Unit', width: 100 },
    { key: 'site', label: 'Site', width: 180 },
    { key: 'controller', label: 'Controller', width: 120 },
    { key: 'status', label: 'Status', width: 90 },
    { key: 'runHours', label: 'Run Hrs', width: 100, align: 'right' as const },
    { key: 'fuel', label: 'Fuel Used (L)', width: 120, align: 'right' as const },
    { key: 'energy', label: 'kWh', width: 110, align: 'right' as const },
    { key: 'load', label: 'Load %', width: 80, align: 'right' as const },
    { key: 'efficiency', label: 'kWh/L', width: 80, align: 'right' as const },
  ];

  const tableData = filtered.map(g => ({
    id: g.id,
    site: g.site,
    controller: g.controllerModel,
    status: g.status,
    runHours: g.runHours.toLocaleString(),
    fuel: g.totalFuelUsed.toLocaleString(),
    energy: g.totalEnergyKWh.toLocaleString(),
    load: `${g.engineLoad}%`,
    efficiency: g.fuelEfficiency.toFixed(1),
  }));

  const outliers = [...filtered].sort((a, b) => b.totalFuelUsed - a.totalFuelUsed).slice(0, 3).map(g => ({ id: g.id, label: g.site }));

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Reports" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto pb-20" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
          <div className="px-6">
            <DateRangePillBar value={dateRange} onChange={setDateRange} />
          </div>

          <div className="p-6 space-y-5">
            {/* Filters Row */}
            <div className="flex items-center gap-3 flex-wrap">
              <Filter size={14} className="text-muted-foreground" />
              <select value={siteFilter} onChange={e => setSiteFilter(e.target.value)}
                className="bg-secondary/30 border border-border rounded-lg px-3 py-2 text-[12px] text-foreground outline-none focus:border-primary/40">
                {sites.map(s => <option key={s} value={s}>{s === 'all' ? 'All Sites' : s}</option>)}
              </select>
              <select value={controllerFilter} onChange={e => setControllerFilter(e.target.value)}
                className="bg-secondary/30 border border-border rounded-lg px-3 py-2 text-[12px] text-foreground outline-none focus:border-primary/40">
                {controllers.map(c => <option key={c} value={c}>{c === 'all' ? 'All Controllers' : c}</option>)}
              </select>
            </div>

            <ReportHeader
              headline={meta.headline(filtered)}
              unit={meta.unit}
              delta={dateRange.compare ? meta.delta : undefined}
              outliers={outliers}
            />

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-[13px] font-semibold text-foreground mb-3">{meta.title} — Per Unit</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                    <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-[13px] font-semibold text-foreground mb-3">Trend — 7 Day</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="trendGrad2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                    <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#trendGrad2)" name="Current" />
                    {dateRange.compare && (
                      <Area type="monotone" dataKey="prev" stroke="hsl(var(--muted-foreground))" strokeWidth={1.5} strokeDasharray="4 4" fill="none" name="Previous" />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {(reportType === 'fuel-consumption' || reportType === 'energy-output') && (
                <div className="bg-card border border-border rounded-xl p-5 lg:col-span-2">
                  <h3 className="text-[13px] font-semibold text-foreground mb-3">L/kWh Scatter — vs Factory Spec</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="x" name="kWh (k)" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <YAxis dataKey="y" name="L/kWh" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <Tooltip contentStyle={chartTooltipStyle} />
                      <ReferenceLine y={0.27} stroke="hsl(var(--warning))" strokeDasharray="6 3" label={{ value: 'Factory Spec 0.27', fill: 'hsl(var(--warning))', fontSize: 10 }} />
                      <Scatter data={scatterData} fill="hsl(var(--primary))">
                        {scatterData.map((d, i) => (
                          <Cell key={i} fill={d.y > 0.3 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'} />
                        ))}
                      </Scatter>
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Data Table */}
            <div>
              <h3 className="text-[13px] font-semibold text-foreground mb-3">Data Table</h3>
              <VirtualTable columns={tableColumns} data={tableData} height={320} />
            </div>
          </div>
        </div>
        <ExportToolbar reportName={meta.title} />
      </main>
    </div>
  );
}
