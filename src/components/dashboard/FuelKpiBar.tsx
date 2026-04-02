import { Fuel, TrendingDown, Clock, AlertTriangle } from 'lucide-react';
import { gensets } from '@/data/gensets';

const FuelKpiBar = () => {
  const running = gensets.filter(g => g.status === 'Running');
  const totalFleetFuel = gensets.reduce((s, g) => s + g.fuelLitres, 0);
  const totalCapacity = gensets.reduce((s, g) => s + g.tankCapacity, 0);
  const fleetFuelPct = Math.round((totalFleetFuel / totalCapacity) * 100);
  const totalBurnRate = running.reduce((s, g) => s + g.consumptionRate, 0);
  const fleetEstRuntime = totalBurnRate > 0 ? (totalFleetFuel / totalBurnRate).toFixed(1) : '—';
  const unitsBelow50 = gensets.filter(g => g.fuelPct < 50).length;

  const kpis = [
    {
      icon: Fuel, label: 'Fleet fuel',
      value: `${fleetFuelPct}%`,
      sub: `${totalFleetFuel.toLocaleString()} of ${totalCapacity.toLocaleString()} L`,
      color: fleetFuelPct > 50 ? 'hsl(var(--primary))' : 'hsl(var(--warning))',
    },
    {
      icon: TrendingDown, label: 'Burn rate',
      value: `${totalBurnRate} L/hr`,
      sub: `${running.length} units active`,
      color: 'hsl(var(--info))',
    },
    {
      icon: Clock, label: 'Runtime left',
      value: `${fleetEstRuntime} hrs`,
      sub: 'At current rate',
      color: Number(fleetEstRuntime) < 12 ? 'hsl(var(--destructive))' : Number(fleetEstRuntime) < 24 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
    },
    {
      icon: AlertTriangle, label: 'Alerts',
      value: unitsBelow50 > 0 ? `${unitsBelow50} low` : 'All OK',
      sub: unitsBelow50 > 0 ? 'Units below 50%' : 'Fleet healthy',
      color: unitsBelow50 > 0 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {kpis.map((k, i) => (
        <div key={i} className="card-surface px-4 py-3 flex items-center gap-3 animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${k.color}15` }}>
            <k.icon size={16} style={{ color: k.color }} />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{k.label}</div>
            <div className="text-[16px] lg:text-[18px] font-medium leading-tight" style={{ color: k.color }}>{k.value}</div>
            <div className="text-[10px] text-muted-foreground truncate">{k.sub}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default FuelKpiBar;
