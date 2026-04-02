import { Fuel, AlertTriangle, TrendingDown, Droplets, Clock } from 'lucide-react';
import { gensets } from '@/data/gensets';

const FuelKpiBar = () => {
  const running = gensets.filter(g => g.status === 'Running');
  const totalFleetFuel = gensets.reduce((s, g) => s + g.fuelLitres, 0);
  const totalCapacity = gensets.reduce((s, g) => s + g.tankCapacity, 0);
  const fleetFuelPct = Math.round((totalFleetFuel / totalCapacity) * 100);
  const totalBurnRate = running.reduce((s, g) => s + g.consumptionRate, 0);
  const dailyBurn = totalBurnRate * 24;
  const lowestUnit = gensets.reduce((a, b) => a.fuelPct < b.fuelPct ? a : b);
  const unitsBelow50 = gensets.filter(g => g.fuelPct < 50).length;
  const avgEfficiency = running.length > 0
    ? (running.reduce((s, g) => s + (g.powerKW / (g.consumptionRate || 1)), 0) / running.length).toFixed(1)
    : '—';
  const fleetEstRuntime = totalBurnRate > 0 ? (totalFleetFuel / totalBurnRate).toFixed(1) : '—';

  const cards = [
    {
      icon: Droplets, label: 'Fleet fuel reserve', value: `${totalFleetFuel.toLocaleString()} L`,
      color: fleetFuelPct > 50 ? '#00C896' : '#F5A623',
      subtitle: `${fleetFuelPct}% of ${totalCapacity.toLocaleString()} L capacity`,
      progress: fleetFuelPct,
      progressColor: fleetFuelPct > 50 ? '#00C896' : fleetFuelPct > 25 ? '#F5A623' : '#EF4444',
    },
    {
      icon: TrendingDown, label: 'Fleet burn rate', value: `${totalBurnRate} L/hr`,
      color: '#378ADD',
      subtitle: `~${dailyBurn.toLocaleString()} L/day · ${running.length} units on load`,
    },
    {
      icon: Clock, label: 'Est. fleet runtime', value: `${fleetEstRuntime} hrs`,
      color: Number(fleetEstRuntime) < 12 ? '#EF4444' : Number(fleetEstRuntime) < 24 ? '#F5A623' : '#00C896',
      subtitle: 'Until refuel required at current rate',
    },
    {
      icon: Fuel, label: 'Fuel efficiency', value: `${avgEfficiency} kW/L`,
      color: '#00C896',
      subtitle: 'Avg. power per litre across running units',
    },
    {
      icon: AlertTriangle, label: 'Fuel alerts',
      value: unitsBelow50 > 0 ? `${unitsBelow50} unit${unitsBelow50 > 1 ? 's' : ''} low` : 'All OK',
      color: unitsBelow50 > 0 ? '#EF4444' : '#00C896',
      subtitle: unitsBelow50 > 0 ? `${lowestUnit.id} critical at ${lowestUnit.fuelPct}%` : 'No units below 50%',
      subtitleColor: unitsBelow50 > 0 ? '#EF4444' : undefined,
    },
  ];

  return (
    <div className="grid grid-cols-5 gap-4">
      {cards.map((c, i) => (
        <div key={i} className="card-surface p-5 flex gap-3 animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
          <div className="flex flex-col items-center gap-2">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${c.color}15` }}>
              <c.icon size={18} style={{ color: c.color }} />
            </div>
            <div className="w-[3px] flex-1 rounded-full" style={{ background: c.color, opacity: 0.4 }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="label-upper mb-1.5">{c.label}</div>
            <div className="text-[22px] font-medium" style={{ color: c.color }}>{c.value}</div>
            {c.progress !== undefined && (
              <div className="w-full h-2 rounded-full mt-2" style={{ background: 'rgba(255,255,255,0.08)' }}>
                <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${c.progress}%`, background: c.progressColor }} />
              </div>
            )}
            <div className="text-[11px] mt-1.5" style={{ color: c.subtitleColor || 'hsl(215 15% 55%)' }}>{c.subtitle}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default FuelKpiBar;
