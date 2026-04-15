import { Fuel, TrendingDown, Clock, AlertTriangle, DollarSign, Gauge, Droplets, Activity } from 'lucide-react';
import { GensetUnit } from '@/data/gensets';

interface FuelKpiBarProps {
  gensets: GensetUnit[];
}

const FuelKpiBar = ({ gensets }: FuelKpiBarProps) => {
  const running = gensets.filter(g => g.status === 'Running');
  const totalFleetFuel = gensets.reduce((s, g) => s + g.fuelLitres, 0);
  const totalCapacity = gensets.reduce((s, g) => s + g.tankCapacity, 0);
  const fleetFuelPct = Math.round((totalFleetFuel / totalCapacity) * 100);
  const totalBurnRate = Math.round(running.reduce((s, g) => s + g.consumptionRate, 0));
  const fleetEstRuntime = totalBurnRate > 0 ? (totalFleetFuel / totalBurnRate).toFixed(1) : '—';
  const unitsBelow50 = gensets.filter(g => g.fuelPct < 50).length;
  const dailyFleetCost = running.reduce((s, g) => s + (g.consumptionRate * 24 * g.fuelCostPerLitre), 0);
  const avgSFC = running.length > 0 ? Math.round(running.reduce((s, g) => s + g.specificFuelConsumption, 0) / running.length) : 0;

  const formatCost = (val: number) => {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(0)}K`;
    return val.toLocaleString();
  };

  const kpis = [
    {
      icon: Fuel, label: 'Fleet Fuel Level',
      value: `${fleetFuelPct}%`,
      sub: `${totalFleetFuel.toLocaleString()} / ${totalCapacity.toLocaleString()} L`,
      color: fleetFuelPct > 50 ? 'hsl(var(--primary))' : fleetFuelPct > 25 ? 'hsl(var(--warning))' : 'hsl(var(--destructive))',
      progress: fleetFuelPct,
    },
    {
      icon: Droplets, label: 'Total Burn Rate',
      value: `${totalBurnRate} L/hr`,
      sub: `${running.length} units active`,
      color: 'hsl(var(--info))',
    },
    {
      icon: Clock, label: 'Fleet Runtime Left',
      value: `${fleetEstRuntime} hrs`,
      sub: 'At current consumption',
      color: Number(fleetEstRuntime) < 12 ? 'hsl(var(--destructive))' : Number(fleetEstRuntime) < 24 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
    },
    {
      icon: DollarSign, label: 'Daily Fuel Cost',
      value: `CDF ${formatCost(Math.round(dailyFleetCost))}`,
      sub: `CDF ${gensets[0]?.fuelCostPerLitre}/L avg`,
      color: 'hsl(var(--warning))',
    },
    {
      icon: Gauge, label: 'Avg SFC',
      value: `${avgSFC} g/kWh`,
      sub: avgSFC > 230 ? 'Above optimal' : 'Within range',
      color: avgSFC > 230 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
    },
    {
      icon: AlertTriangle, label: 'Fuel Alerts',
      value: unitsBelow50 > 0 ? `${unitsBelow50} low` : 'All OK',
      sub: unitsBelow50 > 0 ? 'Units below 50%' : 'Fleet healthy',
      color: unitsBelow50 > 0 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))',
    },
  ];

  return (
    <div className="grid grid-cols-6 gap-2 px-5 py-3 border-b border-border bg-card/50">
      {kpis.map((k, i) => (
        <div key={i} className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-card border border-border animate-fade-up" style={{ animationDelay: `${i * 40}ms` }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${k.color}15` }}>
            <k.icon size={15} style={{ color: k.color }} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground leading-none">{k.label}</div>
            <div className="text-[15px] font-semibold leading-tight mt-0.5" style={{ color: k.color }}>{k.value}</div>
            {k.progress !== undefined && (
              <div className="w-full h-1 rounded-full mt-1 bg-border">
                <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${k.progress}%`, background: k.color }} />
              </div>
            )}
            <div className="text-[9px] text-muted-foreground leading-none mt-0.5">{k.sub}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default FuelKpiBar;
