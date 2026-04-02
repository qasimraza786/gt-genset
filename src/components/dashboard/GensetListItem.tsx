import { GensetUnit } from '@/data/gensets';
import StatusBadge from './StatusBadge';
import { Fuel, TrendingDown, Timer, Zap, MapPin, Settings, BarChart3, AlertTriangle } from 'lucide-react';

interface GensetListItemProps {
  unit: GensetUnit;
  isActive: boolean;
  onClick: () => void;
}

const fuelColor = (pct: number) => pct > 50 ? 'hsl(var(--primary))' : pct > 25 ? 'hsl(var(--warning))' : 'hsl(var(--destructive))';

const GensetListItem = ({ unit, isActive, onClick }: GensetListItemProps) => {
  const color = fuelColor(unit.fuelPct);
  const isRunning = unit.status === 'Running';
  const estHrs = unit.consumptionRate > 0 ? (unit.fuelLitres / unit.consumptionRate).toFixed(1) : '—';

  return (
    <div
      onClick={onClick}
      className={`cursor-pointer transition-all duration-200 border-b border-border last:border-0 ${
        isActive
          ? 'bg-primary/5 border-l-2 border-l-primary'
          : 'hover:bg-secondary/30 border-l-2 border-l-transparent'
      }`}
    >
      <div className="p-4">
        {/* Header row */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-secondary/60 flex items-center justify-center">
              <Settings size={16} className="text-purple" />
            </div>
            <div>
              <div className="text-[14px] font-semibold text-purple">{unit.id}</div>
              <div className="text-[10px] text-muted-foreground">{unit.engine}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={unit.status} pulse={isRunning} />
          </div>
        </div>

        {/* Info grid — 2x2 */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Fuel size={10} style={{ color }} /> Fuel
            </span>
            <span className="font-medium" style={{ color }}>{unit.fuelPct}%</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1 text-muted-foreground">
              <TrendingDown size={10} /> Burn
            </span>
            <span className="font-medium text-foreground">
              {isRunning ? `${unit.consumptionRate} L/hr` : 'Idle'}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Timer size={10} /> Runtime
            </span>
            <span className="font-medium text-foreground">
              {isRunning ? `${estHrs} hrs` : '—'}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Zap size={10} /> Power
            </span>
            <span className="font-medium text-foreground">{unit.powerKW} kW</span>
          </div>
        </div>

        {/* Location + last seen */}
        <div className="flex items-center justify-between mt-2.5 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin size={9} /> {unit.site}
          </span>
          <span>{unit.lastSeen}</span>
        </div>

        {/* Fuel bar */}
        <div className="w-full h-1.5 rounded-full bg-secondary mt-2">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${unit.fuelPct}%`, background: color }}
          />
        </div>
      </div>
    </div>
  );
};

export default GensetListItem;
