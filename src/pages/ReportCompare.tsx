import { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import DateRangePillBar, { type DateRangeValue, getRange } from '@/components/reports/DateRangePillBar';
import AssetTokenPicker, { PALETTE } from '@/components/reports/AssetTokenPicker';
import ExportToolbar from '@/components/reports/ExportToolbar';
import { type GensetUnit } from '@/data/gensets';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend } from 'recharts';
import { ArrowUpDown } from 'lucide-react';

const chartTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 12, fontSize: 12, color: 'hsl(var(--foreground))',
};

export default function ReportCompare() {
  const [dateRange, setDateRange] = useState<DateRangeValue>({ preset: '7d', ...getRange('7d'), compare: false, outageOnly: false, shift: 'all' });
  const [selected, setSelected] = useState<GensetUnit[]>([]);

  const runtimeData = selected.map(g => ({
    name: g.id,
    runHours: g.runHours,
    utilization: Math.round((g.runHours / 8760) * 100),
  }));

  const fuelData = selected.map(g => ({
    name: g.id,
    totalL: g.totalFuelUsed,
    avgLph: g.avgConsumptionRate,
    LpkWh: g.totalEnergyKWh > 0 ? +(g.totalFuelUsed / g.totalEnergyKWh).toFixed(3) : 0,
  }));

  const electricalData = selected.map(g => ({
    name: g.id,
    kWh: g.totalEnergyKWh,
    avgLoad: g.engineLoad,
    pf: g.powerFactor,
  }));

  const alarmTypes = ['Low Oil', 'High Temp', 'Overspeed', 'Earth Fault', 'Service Due'];
  const alarmHeatData = selected.map(g => {
    const row: Record<string, any> = { name: g.id };
    alarmTypes.forEach(t => { row[t] = Math.floor(Math.random() * 10); });
    return row;
  });

  const maintenanceData = selected.map(g => ({
    name: g.id,
    hoursToService: g.hoursToService,
    overdue: g.hoursToService < 0,
    airFilter: g.airFilterPct,
    oilFilter: g.oilFilterPct,
    fuelFilter: g.fuelFilterPct,
  }));

  const fleetAvgRunHours = selected.length > 0 ? Math.round(selected.reduce((s, g) => s + g.runHours, 0) / selected.length) : 0;
  const fleetAvgLoad = selected.length > 0 ? Math.round(selected.reduce((s, g) => s + g.engineLoad, 0) / selected.length) : 0;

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
            <h1 className="text-xl font-bold text-foreground">Comparative Report</h1>
            <AssetTokenPicker selected={selected} onChange={setSelected} />

            {selected.length === 0 ? (
              <div className="bg-card border border-border rounded-xl p-12 text-center">
                <p className="text-muted-foreground text-[14px]">Select up to 6 gensets above to compare</p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* ROW 1: Runtime */}
                <div className="bg-card border border-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[13px] font-semibold text-foreground">Runtime & Utilization</h3>
                    <button className="text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground"><ArrowUpDown size={12} /> Sort</button>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={runtimeData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <YAxis type="category" dataKey="name" width={70} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <Tooltip contentStyle={chartTooltipStyle} />
                      <ReferenceLine x={fleetAvgRunHours} stroke="hsl(var(--warning))" strokeDasharray="6 3" label={{ value: 'Fleet Avg', fill: 'hsl(var(--warning))', fontSize: 10 }} />
                      <Bar dataKey="runHours" radius={[0, 4, 4, 0]}>
                        {runtimeData.map((_, i) => (
                          <rect key={i} fill={PALETTE[i % PALETTE.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* ROW 2: Fuel */}
                <div className="bg-card border border-border rounded-xl p-5">
                  <h3 className="text-[13px] font-semibold text-foreground mb-3">Fuel & Efficiency</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={fuelData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <Tooltip contentStyle={chartTooltipStyle} />
                      <Legend />
                      <Bar dataKey="totalL" name="Total L" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="avgLph" name="Avg L/h" fill="hsl(var(--warning))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* ROW 3: Electrical */}
                <div className="bg-card border border-border rounded-xl p-5">
                  <h3 className="text-[13px] font-semibold text-foreground mb-3">Electrical Output</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={electricalData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <Tooltip contentStyle={chartTooltipStyle} />
                      <Legend />
                      <Bar dataKey="kWh" name="kWh" fill="hsl(var(--info))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="avgLoad" name="Avg Load %" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* ROW 4: Alarm Heatmap */}
                <div className="bg-card border border-border rounded-xl p-5">
                  <h3 className="text-[13px] font-semibold text-foreground mb-3">Alarm Heatmap</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[11px]">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-2 px-2 text-muted-foreground font-medium">Unit</th>
                          {alarmTypes.map(t => <th key={t} className="text-center py-2 px-2 text-muted-foreground font-medium">{t}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {alarmHeatData.map((row, ri) => (
                          <tr key={row.name} className="border-b border-border/30">
                            <td className="py-2 px-2 font-medium text-foreground">{row.name}</td>
                            {alarmTypes.map(t => {
                              const v = row[t] as number;
                              const bg = v > 7 ? 'bg-destructive/40' : v > 3 ? 'bg-warning/30' : v > 0 ? 'bg-primary/15' : 'bg-secondary/20';
                              return <td key={t} className={`py-2 px-2 text-center text-foreground font-medium ${bg} rounded`}>{v}</td>;
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* ROW 5: Maintenance */}
                <div className="bg-card border border-border rounded-xl p-5">
                  <h3 className="text-[13px] font-semibold text-foreground mb-3">Maintenance Posture</h3>
                  <div className="space-y-3">
                    {maintenanceData.map((m, i) => (
                      <div key={m.name} className="flex items-center gap-3">
                        <span className="text-[12px] font-medium text-foreground w-16">{m.name}</span>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-5 bg-secondary/20 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${m.overdue ? 'bg-destructive' : m.hoursToService < 100 ? 'bg-warning' : 'bg-primary'}`}
                                style={{ width: `${Math.max(5, Math.min(100, (m.hoursToService / 500) * 100))}%` }}
                              />
                            </div>
                            <span className={`text-[11px] font-semibold w-20 text-right ${m.overdue ? 'text-destructive' : 'text-foreground'}`}>
                              {m.overdue ? `${Math.abs(m.hoursToService)}h overdue` : `${m.hoursToService}h left`}
                            </span>
                          </div>
                          <div className="flex gap-3 mt-1">
                            <span className="text-[10px] text-muted-foreground">Air: {m.airFilter}%</span>
                            <span className="text-[10px] text-muted-foreground">Oil: {m.oilFilter}%</span>
                            <span className="text-[10px] text-muted-foreground">Fuel: {m.fuelFilter}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <ExportToolbar reportName="Comparative Report" />
      </main>
    </div>
  );
}
