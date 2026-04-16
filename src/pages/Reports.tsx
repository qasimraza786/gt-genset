import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import DateRangePillBar, { type DateRangeValue, getRange } from '@/components/reports/DateRangePillBar';
import {
  Clock, Fuel, Zap, ShieldAlert, Activity, Wrench, Battery, BarChart3,
  TrendingUp, AlertTriangle, FileText, Settings2, Users, CalendarClock,
  Gauge, Power, Droplets, Heart, Scale, ClipboardCheck, UserCheck, Award, ArrowRight, GitCompare, Search
} from 'lucide-react';

const reportSections = [
  {
    title: 'Operations',
    reports: [
      { key: 'runtime', icon: Clock, title: 'Runtime', desc: 'Total run hours and utilization per asset' },
      { key: 'start-stop', icon: Power, title: 'Start/Stop', desc: 'Start success rate and failure analysis' },
      { key: 'load-profile', icon: Gauge, title: 'Load Profile', desc: 'Time in load bands + oversizing flags' },
      { key: 'utility-outage', icon: Zap, title: 'Utility Outage', desc: 'Outage duration and genset response time' },
      { key: 'sla-availability', icon: Award, title: 'SLA / Availability', desc: 'Uptime % vs contracted SLA targets' },
    ],
  },
  {
    title: 'Fuel',
    reports: [
      { key: 'fuel-consumption', icon: Fuel, title: 'Fuel Consumption', desc: 'L consumed, L/kWh vs factory spec' },
      { key: 'fuel-theft', icon: ShieldAlert, title: 'Fuel Theft', desc: 'Confirmed theft events and loss quantification' },
      { key: 'refueling', icon: Droplets, title: 'Refueling', desc: 'Refill frequency and short-fill detection' },
    ],
  },
  {
    title: 'Electrical',
    reports: [
      { key: 'power-quality', icon: Activity, title: 'Power Quality', desc: 'V/Hz deviation and phase imbalance events' },
      { key: 'energy-output', icon: BarChart3, title: 'Energy Output', desc: 'kWh generated and cost per kWh' },
    ],
  },
  {
    title: 'Health',
    reports: [
      { key: 'alarm', icon: AlertTriangle, title: 'Alarm', desc: 'MTBF, recurring codes, and unresolved alerts' },
      { key: 'engine-health', icon: Heart, title: 'Engine Health', desc: 'Coolant, oil, temperature degradation trends' },
      { key: 'battery-health', icon: Battery, title: 'Battery Health', desc: 'CCA estimation and replacement forecast' },
      { key: 'service-maintenance', icon: Wrench, title: 'Service / Maintenance', desc: 'Compliance %, overdue units, filter lifecycle' },
    ],
  },
  {
    title: 'Business',
    reports: [
      { key: 'cost-analysis', icon: TrendingUp, title: 'Cost Analysis', desc: 'Cost per kWh by site and currency' },
      { key: 'operator-actions', icon: UserCheck, title: 'Operator Actions', desc: 'Start/Stop audit trail with PIN verification' },
      { key: 'compliance', icon: ClipboardCheck, title: 'Compliance', desc: 'Document expiry tracking and renewal alerts' },
    ],
  },
];

const recentReports = [
  { type: 'fuel-consumption', title: 'Fuel Consumption', date: 'Apr 14, 2026' },
  { type: 'runtime', title: 'Runtime', date: 'Apr 13, 2026' },
  { type: 'alarm', title: 'Alarm Report', date: 'Apr 12, 2026' },
  { type: 'cost-analysis', title: 'Cost Analysis', date: 'Apr 11, 2026' },
  { type: 'load-profile', title: 'Load Profile', date: 'Apr 10, 2026' },
];

export default function Reports() {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState<DateRangeValue>({
    preset: '7d',
    ...getRange('7d'),
    compare: false,
    outageOnly: false,
    shift: 'all',
  });

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Reports" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
          <div className="px-6">
            <DateRangePillBar value={dateRange} onChange={setDateRange} />
          </div>

          <div className="p-6 space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                  <FileText size={22} className="text-primary" /> Reports & Analytics
                </h1>
                <p className="text-[12px] text-muted-foreground mt-1">17 report types · Real-time fleet intelligence</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => navigate('/reports/compare')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90 transition-colors">
                  <GitCompare size={14} /> Comparative Report
                </button>
                <button onClick={() => navigate('/admin/scheduled-reports')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-foreground text-[12px] font-medium hover:bg-secondary/80 border border-border transition-colors">
                  <CalendarClock size={14} /> Scheduled Reports
                </button>
              </div>
            </div>

            {/* Recent Reports */}
            <div>
              <h2 className="text-[13px] font-semibold text-foreground mb-3">Recent Reports</h2>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                {recentReports.map((r, i) => (
                  <button key={i} onClick={() => navigate(`/reports/${r.type}`)}
                    className="shrink-0 w-44 bg-card border border-border rounded-xl p-3.5 hover:border-primary/30 hover:shadow-sm transition-all text-left group">
                    <div className="text-[12px] font-medium text-foreground group-hover:text-primary transition-colors">{r.title}</div>
                    <div className="text-[10px] text-muted-foreground mt-1">{r.date}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Report Grid */}
            {reportSections.map(section => (
              <div key={section.title}>
                <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">{section.title}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {section.reports.map(r => (
                    <button key={r.key} onClick={() => navigate(`/reports/${r.key}`)}
                      className="bg-card border border-border rounded-xl p-4 hover:border-primary/30 hover:shadow-md transition-all text-left group">
                      <div className="flex items-center gap-2.5 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <r.icon size={16} className="text-primary" />
                        </div>
                        <span className="text-[13px] font-semibold text-foreground">{r.title}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed mb-3">{r.desc}</p>
                      <div className="flex items-center gap-1 text-[11px] text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        Generate <ArrowRight size={12} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
