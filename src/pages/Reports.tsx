import { useState, useMemo } from 'react';
import { useCurrency } from '@/contexts/CurrencyContext';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import { FileText, Download, Calendar, Fuel, Zap, Clock, TrendingUp, ChevronDown, FileSpreadsheet, ShieldAlert } from 'lucide-react';
import { gensets } from '@/data/gensets';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import FuelTheftPanel from '@/components/dashboard/FuelTheftPanel';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarWidget } from '@/components/ui/calendar';
import { format, subDays, startOfMonth, startOfWeek } from 'date-fns';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const chartTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 12,
  fontSize: 12,
  color: 'hsl(var(--foreground))',
};

type ReportType = 'fuel' | 'energy' | 'runtime' | 'cost' | 'theft';
type DatePreset = 'today' | 'yesterday' | '7days' | '30days' | 'month' | 'custom';

const presetLabels: Record<DatePreset, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  '7days': 'Last 7 Days',
  '30days': 'Last 30 Days',
  month: 'This Month',
  custom: 'Custom Range',
};

const generateReportData = (days: number) => {
  const data = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = subDays(new Date(), i);
    const label = days <= 1 ? format(d, 'HH:mm') : days <= 7 ? format(d, 'EEE') : format(d, 'dd MMM');
    data.push({
      name: label,
      fuel: Math.round(800 + Math.random() * 400),
      energy: Math.round(3200 + Math.random() * 1800),
      runtime: +(8 + Math.random() * 14).toFixed(1),
      cost: Math.round(2500000 + Math.random() * 1200000),
    });
  }
  return data;
};

const perUnitData = gensets.map(g => ({
  name: g.id,
  site: g.site,
  fuel: g.totalFuelUsed,
  energy: g.totalEnergyKWh,
  runtime: g.runHours,
  cost: g.totalFuelUsed * g.fuelCostPerLitre,
  efficiency: g.fuelEfficiency,
  sfc: g.specificFuelConsumption,
  avgRate: g.avgConsumptionRate,
  engineStarts: g.engineStarts,
  ratedKW: g.ratedKW,
  currentLoad: g.engineLoad,
}));

const costBreakdown = [
  { name: 'Fuel', value: 78, color: 'hsl(var(--primary))' },
  { name: 'Maintenance', value: 12, color: 'hsl(var(--warning))' },
  { name: 'Parts', value: 7, color: 'hsl(var(--accent))' },
  { name: 'Labour', value: 3, color: 'hsl(var(--muted))' },
];

const fuelKPIData = gensets.map(g => ({
  name: g.id,
  sfc: g.specificFuelConsumption,
  efficiency: g.fuelEfficiency,
  avgRate: g.avgConsumptionRate,
  costPerKWh: g.totalFuelUsed > 0 && g.totalEnergyKWh > 0
    ? +((g.totalFuelUsed * g.fuelCostPerLitre) / g.totalEnergyKWh).toFixed(1)
    : 0,
}));



const Reports = () => {
  const { currencyCode, currencySymbol, formatCurrencyCompact, fuelPrice } = useCurrency();

  const handleExportPDF = (dateLabel: string) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Genset Fleet Report', 14, 20);
    doc.setFontSize(10);
    doc.text(`Period: ${dateLabel}  |  Generated: ${format(new Date(), 'dd MMM yyyy HH:mm')}`, 14, 28);

    autoTable(doc, {
      startY: 35,
      head: [['Unit', 'Site', 'Controller', 'Status', 'Run Hrs', 'Fuel Used (L)', 'kWh/L', 'SFC (g/kWh)', 'Load %', `Cost (${currencyCode})`]],
      body: gensets.map(g => [
        g.id, g.site, g.controllerModel, g.status,
        g.runHours.toLocaleString(), g.totalFuelUsed.toLocaleString(),
        g.fuelEfficiency.toString(), g.specificFuelConsumption.toString(),
        `${g.engineLoad}%`, (g.totalFuelUsed * g.fuelCostPerLitre).toLocaleString(),
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [30, 64, 175] },
    });

    const finalY = (doc as any).lastAutoTable?.finalY || 120;
    doc.setFontSize(12);
    doc.text('Fuel KPI Summary', 14, finalY + 12);
    autoTable(doc, {
      startY: finalY + 18,
      head: [['Unit', 'Avg Consumption (L/hr)', 'SFC (g/kWh)', 'Efficiency (kWh/L)', `Cost/kWh (${currencyCode})`]],
      body: fuelKPIData.map(g => [g.name, gensets.find(u => u.id === g.name)?.avgConsumptionRate || 0, g.sfc, g.efficiency, g.costPerKWh]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [22, 163, 74] },
    });

    doc.save(`Fleet_Report_${format(new Date(), 'yyyyMMdd')}.pdf`);
    toast.success('PDF report downloaded!');
  };

  const handleExportExcel = (dateLabel: string) => {
    const fleetData = gensets.map(g => ({
      'Unit ID': g.id,
      'Site': g.site,
      'Address': g.address,
      'Controller': g.controllerModel,
      'Engine': g.engine,
      'Status': g.status,
      'Mode': g.controllerMode,
      'Run Hours': g.runHours,
      'Engine Starts': g.engineStarts,
      'Fuel Level (%)': g.fuelPct,
      'Fuel (L)': g.fuelLitres,
      'Tank Capacity (L)': g.tankCapacity,
      'Total Fuel Used (L)': g.totalFuelUsed,
      'Avg Consumption (L/hr)': g.avgConsumptionRate,
      'SFC (g/kWh)': g.specificFuelConsumption,
      'Efficiency (kWh/L)': g.fuelEfficiency,
      [`Fuel Cost/L (${currencyCode})`]: g.fuelCostPerLitre,
      [`Total Fuel Cost (${currencyCode})`]: g.totalFuelUsed * g.fuelCostPerLitre,
      'Power (kW)': g.powerKW,
      'Rated (kW)': g.ratedKW,
      'Load (%)': g.engineLoad,
      'Voltage (V)': g.voltage,
      'Frequency (Hz)': g.frequency,
      'Power Factor': g.powerFactor,
      'Total Energy (kWh)': g.totalEnergyKWh,
      'Oil Pressure (bar)': g.oilPressure,
      'Coolant Temp (°C)': g.coolantTemp,
      'Battery (V)': g.batteryVoltage,
      'RPM': g.rpm,
      'Last Refill (L)': g.lastRefillLitres,
      'Hrs to Service': g.hoursToService,
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(fleetData);
    ws['!cols'] = Object.keys(fleetData[0]).map(() => ({ wch: 18 }));
    XLSX.utils.book_append_sheet(wb, ws, 'Fleet Overview');

    const fuelWs = XLSX.utils.json_to_sheet(fuelKPIData.map(g => ({
      'Unit': g.name,
      'SFC (g/kWh)': g.sfc,
      'Efficiency (kWh/L)': g.efficiency,
      'Avg Rate (L/hr)': g.avgRate,
      [`Cost/kWh (${currencyCode})`]: g.costPerKWh,
    })));
    XLSX.utils.book_append_sheet(wb, fuelWs, 'Fuel KPIs');

    XLSX.writeFile(wb, `Fleet_Report_${format(new Date(), 'yyyyMMdd')}.xlsx`);
    toast.success('Excel report downloaded!');
  };
  const [activeReport, setActiveReport] = useState<ReportType>('fuel');
  const [datePreset, setDatePreset] = useState<DatePreset>('7days');
  const [customFrom, setCustomFrom] = useState<Date | undefined>(subDays(new Date(), 7));
  const [customTo, setCustomTo] = useState<Date | undefined>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickingField, setPickingField] = useState<'from' | 'to'>('from');

  const days = useMemo(() => {
    switch (datePreset) {
      case 'today': return 1;
      case 'yesterday': return 1;
      case '7days': return 7;
      case '30days': return 30;
      case 'month': return new Date().getDate();
      case 'custom': return customFrom && customTo
        ? Math.max(1, Math.ceil((customTo.getTime() - customFrom.getTime()) / 86400000))
        : 7;
    }
  }, [datePreset, customFrom, customTo]);

  const trendData = useMemo(() => generateReportData(days), [days]);

  const totalFuel = gensets.reduce((s, g) => s + g.totalFuelUsed, 0);
  const totalEnergy = gensets.reduce((s, g) => s + g.totalEnergyKWh, 0);
  const totalRunHours = gensets.reduce((s, g) => s + g.runHours, 0);
  const totalCost = totalFuel * fuelPrice;
  const avgSFC = gensets.filter(g => g.specificFuelConsumption > 0).reduce((s, g) => s + g.specificFuelConsumption, 0) / gensets.filter(g => g.specificFuelConsumption > 0).length;
  const avgEfficiency = gensets.filter(g => g.fuelEfficiency > 0).reduce((s, g) => s + g.fuelEfficiency, 0) / gensets.filter(g => g.fuelEfficiency > 0).length;

  const tabs: { key: ReportType; label: string; icon: any; value: string; sub: string }[] = [
    { key: 'fuel', label: 'Fuel Analytics', icon: Fuel, value: `${(totalFuel / 1000).toFixed(0)}k L`, sub: `Avg SFC: ${avgSFC.toFixed(0)} g/kWh` },
    { key: 'energy', label: 'Energy', icon: Zap, value: `${(totalEnergy / 1000).toFixed(0)}k kWh`, sub: `Avg Eff: ${avgEfficiency.toFixed(1)} kWh/L` },
    { key: 'runtime', label: 'Runtime', icon: Clock, value: `${totalRunHours.toLocaleString()} hrs`, sub: `${gensets.reduce((s, g) => s + g.engineStarts, 0).toLocaleString()} starts` },
    { key: 'cost', label: 'Cost', icon: TrendingUp, value: formatCurrencyCompact(totalCost), sub: `${currencySymbol} ${((totalCost / totalEnergy)).toFixed(1)}/kWh` },
    { key: 'theft', label: 'Fuel Theft', icon: ShieldAlert, value: '3 Active', sub: 'Anomaly detection' },
  ];

  const dateLabel = datePreset === 'custom' && customFrom && customTo
    ? `${format(customFrom, 'dd MMM')} – ${format(customTo, 'dd MMM yyyy')}`
    : presetLabels[datePreset];

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Reports" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                <FileText size={22} className="text-primary" /> Reports & Analytics
              </h1>
              <p className="text-[12px] text-muted-foreground mt-1">Fleet-wide performance reports · DSE/ComAp Modbus data</p>
            </div>
            <div className="flex items-center gap-2">
              {/* Date Range Selector */}
              <Popover>
                <PopoverTrigger asChild>
                  <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/50 border border-border text-[12px] text-foreground hover:bg-secondary/80 transition-colors">
                    <Calendar size={14} /> {dateLabel} <ChevronDown size={12} />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <div className="p-3 space-y-1 border-b border-border">
                    {(['today', 'yesterday', '7days', '30days', 'month'] as DatePreset[]).map(p => (
                      <button key={p} onClick={() => { setDatePreset(p); }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-[12px] transition-colors ${datePreset === p ? 'bg-primary/10 text-primary font-medium' : 'text-foreground hover:bg-secondary/50'}`}>
                        {presetLabels[p]}
                      </button>
                    ))}
                  </div>
                  <div className="p-3">
                    <div className="text-[11px] text-muted-foreground mb-2 font-medium">Custom Range</div>
                    <div className="flex gap-2 mb-2">
                      <button onClick={() => { setPickingField('from'); setShowDatePicker(true); setDatePreset('custom'); }}
                        className="flex-1 px-3 py-2 rounded-lg border border-border text-[11px] text-foreground hover:bg-secondary/30">
                        From: {customFrom ? format(customFrom, 'dd MMM yyyy') : '—'}
                      </button>
                      <button onClick={() => { setPickingField('to'); setShowDatePicker(true); setDatePreset('custom'); }}
                        className="flex-1 px-3 py-2 rounded-lg border border-border text-[11px] text-foreground hover:bg-secondary/30">
                        To: {customTo ? format(customTo, 'dd MMM yyyy') : '—'}
                      </button>
                    </div>
                    {showDatePicker && (
                      <CalendarWidget
                        mode="single"
                        selected={pickingField === 'from' ? customFrom : customTo}
                        onSelect={(d) => {
                          if (pickingField === 'from') setCustomFrom(d);
                          else setCustomTo(d);
                          setShowDatePicker(false);
                        }}
                        className="p-3 pointer-events-auto"
                      />
                    )}
                  </div>
                </PopoverContent>
              </Popover>
              <button onClick={() => handleExportPDF(dateLabel)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90 transition-colors">
                <Download size={14} /> PDF
              </button>
              <button onClick={() => handleExportExcel(dateLabel)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground text-[12px] font-medium hover:bg-accent/80 transition-colors border border-border">
                <FileSpreadsheet size={14} /> Excel
              </button>
            </div>
          </div>

          {/* KPI Tabs — 5 columns */}
          <div className="grid grid-cols-5 gap-4">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setActiveReport(t.key)}
                className={`p-4 rounded-xl border transition-all text-left ${
                  activeReport === t.key
                    ? 'bg-primary/10 border-primary/30 shadow-sm'
                    : 'bg-card border-border hover:border-foreground/20'
                }`}>
                <div className="flex items-center gap-2 mb-1">
                  <t.icon size={16} className={activeReport === t.key ? 'text-primary' : 'text-muted-foreground'} />
                  <span className="text-[12px] text-muted-foreground">{t.label}</span>
                </div>
                <div className="text-lg font-bold text-foreground">{t.value}</div>
                <div className="text-[11px] text-muted-foreground">{t.sub}</div>
              </button>
            ))}
          </div>

          {/* Main Content */}
          {activeReport === 'theft' ? (
            <FuelTheftPanel />
          ) : (
          <div className="grid grid-cols-2 gap-5">
            {/* Trend Chart */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-[13px] font-semibold text-foreground mb-1">
                {activeReport === 'fuel' ? 'Fuel Consumption Trend' : activeReport === 'energy' ? 'Energy Generation Trend' : activeReport === 'runtime' ? 'Runtime Hours Trend' : 'Operating Cost Trend'}
              </h3>
              <div className="text-[10px] text-muted-foreground mb-3">{dateLabel}</div>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Area type="monotone" dataKey={activeReport} stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#trendGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Per-Unit Comparison */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-[13px] font-semibold text-foreground mb-3">Per-Unit Comparison</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={perUnitData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey={activeReport} fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Fuel KPIs — Always visible when fuel tab */}
            {activeReport === 'fuel' && (
              <>
                <div className="bg-card border border-border rounded-xl p-5">
                  <h3 className="text-[13px] font-semibold text-foreground mb-3">Fuel Efficiency KPIs</h3>
                  <div className="space-y-3">
                    {fuelKPIData.map(g => (
                      <div key={g.name} className="flex items-center gap-3">
                        <span className="text-[12px] font-medium text-foreground w-16">{g.name}</span>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground w-12">SFC</span>
                            <div className="flex-1 h-4 bg-secondary/30 rounded-full overflow-hidden">
                              <div className="h-full rounded-full bg-primary/70" style={{ width: `${Math.min(100, (g.sfc / 260) * 100)}%` }} />
                            </div>
                            <span className="text-[11px] font-semibold text-foreground w-20 text-right">{g.sfc} g/kWh</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground w-12">Eff</span>
                            <div className="flex-1 h-4 bg-secondary/30 rounded-full overflow-hidden">
                              <div className="h-full rounded-full bg-info/70" style={{ width: `${(g.efficiency / 5) * 100}%` }} />
                            </div>
                            <span className="text-[11px] font-semibold text-foreground w-20 text-right">{g.efficiency} kWh/L</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-5">
                  <h3 className="text-[13px] font-semibold text-foreground mb-3">Fuel Cost per kWh by Unit</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={fuelKPIData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                      <YAxis type="category" dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} width={55} />
                      <Tooltip contentStyle={chartTooltipStyle} formatter={(v: number) => [`CDF ${v}`, 'Cost/kWh']} />
                      <Bar dataKey="costPerKWh" fill="hsl(var(--warning))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}

            {/* Cost Breakdown Pie */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-[13px] font-semibold text-foreground mb-3">Cost Breakdown</h3>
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

            {/* Unit Summary Table */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-[13px] font-semibold text-foreground mb-3">Fleet Summary</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 text-muted-foreground font-medium">Unit</th>
                      <th className="text-right py-2 text-muted-foreground font-medium">Run Hrs</th>
                      <th className="text-right py-2 text-muted-foreground font-medium">Starts</th>
                      <th className="text-right py-2 text-muted-foreground font-medium">Fuel (L)</th>
                      <th className="text-right py-2 text-muted-foreground font-medium">kWh/L</th>
                      <th className="text-right py-2 text-muted-foreground font-medium">SFC</th>
                      <th className="text-right py-2 text-muted-foreground font-medium">Load %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {perUnitData.map(u => (
                      <tr key={u.name} className="border-b border-border/50">
                        <td className="py-2 font-medium text-foreground">{u.name}</td>
                        <td className="py-2 text-right text-foreground">{u.runtime.toLocaleString()}</td>
                        <td className="py-2 text-right text-foreground">{u.engineStarts.toLocaleString()}</td>
                        <td className="py-2 text-right text-foreground">{u.fuel.toLocaleString()}</td>
                        <td className="py-2 text-right text-foreground">{u.efficiency}</td>
                        <td className="py-2 text-right text-foreground">{u.sfc}</td>
                        <td className="py-2 text-right text-foreground">{u.currentLoad}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Reports;
