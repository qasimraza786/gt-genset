import { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import { FileText, Download, Calendar, Filter, BarChart3, TrendingUp, Fuel, Zap, Clock, ChevronDown } from 'lucide-react';
import { gensets } from '@/data/gensets';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const chartTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 12,
  fontSize: 12,
  color: 'hsl(var(--foreground))',
};

type ReportType = 'fuel' | 'energy' | 'runtime' | 'cost';

const fuelConsumptionData = [
  { name: 'GEN-101', daily: 912, weekly: 6084, monthly: 24960 },
  { name: 'GEN-204', daily: 0, weekly: 1240, monthly: 8920 },
  { name: 'GEN-309', daily: 0, weekly: 0, monthly: 15600 },
  { name: 'GEN-412', daily: 672, weekly: 4432, monthly: 19040 },
];

const monthlyTrendData = [
  { month: 'Oct', fuel: 42000, energy: 186000, cost: 12180000 },
  { month: 'Nov', fuel: 38500, energy: 172000, cost: 11165000 },
  { month: 'Dec', fuel: 45200, energy: 198000, cost: 13108000 },
  { month: 'Jan', fuel: 41800, energy: 184000, cost: 12122000 },
  { month: 'Feb', fuel: 39200, energy: 176000, cost: 11368000 },
  { month: 'Mar', fuel: 43600, energy: 192000, cost: 12644000 },
  { month: 'Apr', fuel: 36800, energy: 164000, cost: 10672000 },
];

const costBreakdown = [
  { name: 'Fuel', value: 78, color: 'hsl(var(--primary))' },
  { name: 'Maintenance', value: 12, color: 'hsl(var(--warning))' },
  { name: 'Parts', value: 7, color: 'hsl(var(--accent))' },
  { name: 'Labour', value: 3, color: 'hsl(var(--muted))' },
];

const reportHistory = [
  { id: 'R-2026-04-01', title: 'Monthly Fuel Consumption — March 2026', date: '01 Apr 2026', type: 'Fuel', size: '2.4 MB' },
  { id: 'R-2026-03-15', title: 'Fleet Runtime Analysis — Q1 2026', date: '15 Mar 2026', type: 'Runtime', size: '4.1 MB' },
  { id: 'R-2026-03-01', title: 'Monthly Cost Report — February 2026', date: '01 Mar 2026', type: 'Cost', size: '1.8 MB' },
  { id: 'R-2026-02-15', title: 'Energy Generation Summary — Feb 2026', date: '15 Feb 2026', type: 'Energy', size: '3.2 MB' },
  { id: 'R-2026-02-01', title: 'Monthly Fuel Consumption — January 2026', date: '01 Feb 2026', type: 'Fuel', size: '2.1 MB' },
  { id: 'R-2026-01-15', title: 'Annual Fleet Performance — 2025', date: '15 Jan 2026', type: 'Runtime', size: '8.7 MB' },
];

const Reports = () => {
  const [activeReport, setActiveReport] = useState<ReportType>('fuel');
  const [dateRange, setDateRange] = useState('This Month');

  const totalFuel = gensets.reduce((s, g) => s + g.totalFuelUsed, 0);
  const totalEnergy = gensets.reduce((s, g) => s + g.totalEnergyKWh, 0);
  const totalRunHours = gensets.reduce((s, g) => s + g.runHours, 0);
  const totalCost = totalFuel * 290;

  const tabs: { key: ReportType; label: string; icon: any; value: string }[] = [
    { key: 'fuel', label: 'Fuel', icon: Fuel, value: `${(totalFuel / 1000).toFixed(0)}k L` },
    { key: 'energy', label: 'Energy', icon: Zap, value: `${(totalEnergy / 1000).toFixed(0)}k kWh` },
    { key: 'runtime', label: 'Runtime', icon: Clock, value: `${(totalRunHours).toLocaleString()} hrs` },
    { key: 'cost', label: 'Cost', icon: TrendingUp, value: `PKR ${(totalCost / 1e6).toFixed(1)}M` },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Reports" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                <FileText size={22} className="text-primary" /> Reports & Analytics
              </h1>
              <p className="text-[12px] text-muted-foreground mt-1">Fleet-wide performance reports and historical data</p>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/50 border border-border text-[12px] text-foreground hover:bg-secondary/80 transition-colors">
                <Calendar size={14} /> {dateRange} <ChevronDown size={12} />
              </button>
              <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90 transition-colors">
                <Download size={14} /> Export PDF
              </button>
            </div>
          </div>

          {/* KPI Tabs */}
          <div className="grid grid-cols-4 gap-4">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setActiveReport(t.key)}
                className={`p-4 rounded-xl border transition-all text-left ${
                  activeReport === t.key
                    ? 'bg-primary/10 border-primary/30 shadow-sm'
                    : 'bg-card border-border hover:border-foreground/20'
                }`}>
                <div className="flex items-center gap-2 mb-2">
                  <t.icon size={16} className={activeReport === t.key ? 'text-primary' : 'text-muted-foreground'} />
                  <span className="text-[12px] text-muted-foreground">{t.label}</span>
                </div>
                <div className="text-lg font-bold text-foreground">{t.value}</div>
              </button>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-2 gap-6">
            {/* Bar chart */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-[13px] font-semibold text-foreground mb-4">
                {activeReport === 'fuel' ? 'Fuel Consumption by Unit' : activeReport === 'energy' ? 'Energy Generated by Unit' : activeReport === 'runtime' ? 'Run Hours by Unit' : 'Operating Cost by Unit'}
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={fuelConsumptionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="monthly" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Trend line */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-[13px] font-semibold text-foreground mb-4">Monthly Trend</h3>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Line type="monotone" dataKey={activeReport} stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Cost pie */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-[13px] font-semibold text-foreground mb-4">Cost Breakdown</h3>
              <div className="flex items-center gap-6">
                <ResponsiveContainer width={180} height={180}>
                  <PieChart>
                    <Pie data={costBreakdown} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={3}>
                      {costBreakdown.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={chartTooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-3">
                  {costBreakdown.map(c => (
                    <div key={c.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                      <span className="text-[12px] text-muted-foreground">{c.name}</span>
                      <span className="text-[12px] font-semibold text-foreground ml-auto">{c.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Per-unit efficiency */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-[13px] font-semibold text-foreground mb-4">Unit Efficiency (kWh/L)</h3>
              <div className="space-y-3">
                {gensets.map(g => (
                  <div key={g.id} className="flex items-center gap-3">
                    <span className="text-[12px] font-medium text-foreground w-16">{g.id}</span>
                    <div className="flex-1 h-6 bg-secondary/30 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-primary/80" style={{ width: `${(g.fuelEfficiency / 5) * 100}%` }} />
                    </div>
                    <span className="text-[12px] font-semibold text-foreground w-16 text-right">{g.fuelEfficiency} kWh/L</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Report History */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h3 className="text-[13px] font-semibold text-foreground mb-4">Report History</h3>
            <div className="divide-y divide-border">
              {reportHistory.map(r => (
                <div key={r.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <FileText size={16} className="text-muted-foreground" />
                    <div>
                      <div className="text-[13px] font-medium text-foreground">{r.title}</div>
                      <div className="text-[11px] text-muted-foreground">{r.date} · {r.size}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      r.type === 'Fuel' ? 'bg-primary/10 text-primary' :
                      r.type === 'Runtime' ? 'bg-accent/50 text-accent-foreground' :
                      r.type === 'Cost' ? 'bg-warning/10 text-warning' :
                      'bg-secondary text-secondary-foreground'
                    }`}>{r.type}</span>
                    <button className="p-1.5 rounded-lg hover:bg-secondary/50 transition-colors">
                      <Download size={14} className="text-muted-foreground" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Reports;
