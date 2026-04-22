import { Fuel, TrendingDown, Clock, AlertTriangle, DollarSign, Gauge, Droplets, Activity, Info } from 'lucide-react';
import { GensetUnit } from '@/data/gensets';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface FuelKpiBarProps {
  gensets: GensetUnit[];
}

const FuelKpiBar = ({ gensets }: FuelKpiBarProps) => {
  const { currencySymbol, formatCurrencyCompact } = useCurrency();
  const running = gensets.filter(g => g.status === 'Running');
  const totalFleetFuel = gensets.reduce((s, g) => s + g.fuelLitres, 0);
  const totalCapacity = gensets.reduce((s, g) => s + g.tankCapacity, 0);
  const fleetFuelPct = Math.round((totalFleetFuel / totalCapacity) * 100);
  const totalBurnRate = Math.round(running.reduce((s, g) => s + g.consumptionRate, 0));
  const fleetEstRuntime = totalBurnRate > 0 ? (totalFleetFuel / totalBurnRate).toFixed(1) : '—';
  const unitsBelow50 = gensets.filter(g => g.fuelPct < 50).length;
  const dailyFleetCost = running.reduce((s, g) => s + (g.consumptionRate * 24 * g.fuelCostPerLitre), 0);
  const avgSFC = running.length > 0 ? Math.round(running.reduce((s, g) => s + g.specificFuelConsumption, 0) / running.length) : 0;

  const kpis = [
    {
      icon: Fuel, label: 'Fleet Fuel Level',
      value: `${fleetFuelPct}%`,
      sub: `${totalFleetFuel.toLocaleString()} / ${totalCapacity.toLocaleString()} L`,
      color: fleetFuelPct > 50 ? 'hsl(var(--primary))' : fleetFuelPct > 25 ? 'hsl(var(--warning))' : 'hsl(var(--destructive))',
      progress: fleetFuelPct,
      info: 'Total fuel across all tanks as a percentage of total capacity. Calculated as (Total Litres ÷ Total Tank Capacity) × 100.',
    },
    {
      icon: Droplets, label: 'Total Burn Rate',
      value: `${totalBurnRate} L/hr`,
      sub: `${running.length} units active`,
      color: 'hsl(var(--info))',
      info: 'Combined fuel consumption rate of all currently running gensets. Measured via flow meters or calculated from engine load and SFC curves.',
    },
    {
      icon: Clock, label: 'Fleet Runtime Left',
      value: `${fleetEstRuntime} hrs`,
      sub: 'At current consumption',
      color: Number(fleetEstRuntime) < 12 ? 'hsl(var(--destructive))' : Number(fleetEstRuntime) < 24 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
      info: 'Estimated hours of operation remaining before fuel depletion. Calculated as Total Fuel Litres ÷ Total Burn Rate (L/hr). Updates in real-time.',
    },
    {
      icon: DollarSign, label: 'Daily Fuel Cost',
      value: formatCurrencyCompact(Math.round(dailyFleetCost)),
      sub: `${currencySymbol} ${gensets[0]?.fuelCostPerLitre}/L avg`,
      color: 'hsl(var(--warning))',
      info: 'Projected 24-hour fuel cost based on current consumption rates. Calculated as Burn Rate × 24hrs × Fuel Price per Litre for each running unit.',
    },
    {
      icon: Gauge, label: 'Est. SFC',
      value: `~${avgSFC} g/kWh`,
      sub: 'Estimated — flow meter required',
      color: avgSFC > 230 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
      info: 'ESTIMATED Specific Fuel Consumption. True g/kWh requires a fuel flow meter (DFM, VZO) on supply+return lines. Value shown is derived from tank-level deltas and engine load — accuracy ±10%.',
    },
    {
      icon: AlertTriangle, label: 'Fuel Alerts',
      value: unitsBelow50 > 0 ? `${unitsBelow50} low` : 'All OK',
      sub: unitsBelow50 > 0 ? 'Units below 50%' : 'Fleet healthy',
      color: unitsBelow50 > 0 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))',
      info: 'Count of gensets with fuel level below 50%. These units may need refuelling soon to avoid service interruption.',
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
            <div className="flex items-center gap-1">
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground leading-none">{k.label}</span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info size={11} className="text-blue-400 cursor-help shrink-0 hover:text-blue-300 transition-colors" />
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[220px] text-[11px] leading-snug">
                  {k.info}
                </TooltipContent>
              </Tooltip>
            </div>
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
