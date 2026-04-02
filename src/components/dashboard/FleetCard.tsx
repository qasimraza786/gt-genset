import { GensetUnit } from '@/data/gensets';
import StatusBadge from './StatusBadge';
import { Fuel, Timer, TrendingDown, Zap, AlertTriangle } from 'lucide-react';

interface FleetCardProps {
  unit: GensetUnit;
  isActive: boolean;
  onClick: () => void;
  onDetailClick?: () => void;
}

const fuelColor = (pct: number) => pct > 50 ? '#00C896' : pct > 25 ? '#F5A623' : '#EF4444';

const FleetCard = ({ unit, isActive, onClick, onDetailClick }: FleetCardProps) => {
  const color = fuelColor(unit.fuelPct);
  const isRunning = unit.status === 'Running';
  const estHrs = unit.consumptionRate > 0 ? (unit.fuelLitres / unit.consumptionRate).toFixed(1) : '—';

  return (
    <div onClick={onClick}
      className="card-surface overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-[0_0_0_1px_rgba(0,200,150,0.3)]"
      style={isActive ? { borderColor: 'rgba(0,200,150,0.5)' } : {}}>
      {/* Fuel level top bar — proportional width */}
      <div className="h-1.5 w-full" style={{ background: 'rgba(255,255,255,0.04)' }}>
        <div className="h-full transition-all duration-700" style={{ width: `${unit.fuelPct}%`, background: color }} />
      </div>

      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-1">
          <span className="text-[14px] font-medium" style={{ color: '#7C6DED' }}>{unit.id}</span>
          <StatusBadge status={unit.status} pulse={unit.status === 'Running'} />
        </div>
        <div className="text-[11px] text-muted-foreground mb-3">{unit.site}</div>

        {/* FUEL = HERO METRIC */}
        <div className="card-inner p-3 mb-3" style={{ border: `1px solid ${color}20` }}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Fuel size={13} style={{ color }} />
              <span className="text-[10px] text-muted-foreground">Fuel level</span>
            </div>
            <span className="text-[18px] font-medium" style={{ color }}>{unit.fuelPct}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${unit.fuelPct}%`, background: color }} />
          </div>
          <div className="flex items-center justify-between mt-2 text-[10px] text-muted-foreground">
            <span>{unit.fuelLitres} / {unit.tankCapacity} L</span>
            {unit.fuelPct <= 50 && (
              <span className="flex items-center gap-1" style={{ color }}>
                <AlertTriangle size={9} />
                {unit.fuelPct <= 25 ? 'Refuel now' : 'Low'}
              </span>
            )}
          </div>
        </div>

        {/* Fuel stats */}
        <div className="space-y-1.5 mb-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 text-muted-foreground"><TrendingDown size={10} /> Burn rate</span>
            <span className="font-medium text-foreground">{isRunning ? `${unit.consumptionRate} L/hr` : 'Idle'}</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 text-muted-foreground"><Timer size={10} /> Est. runtime</span>
            <span className="font-medium" style={{
              color: isRunning ? (Number(estHrs) < 8 ? '#EF4444' : Number(estHrs) < 18 ? '#F5A623' : '#00C896') : 'hsl(215 15% 55%)'
            }}>{isRunning ? `${estHrs} hrs` : '—'}</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 text-muted-foreground"><Zap size={10} /> Power</span>
            <span className="font-medium text-foreground">{unit.powerKW} kW</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="text-[10px]" style={{ color: unit.status === 'Service' ? '#EF4444' : 'hsl(215 15% 55%)' }}>
            {unit.lastSeen}
          </div>
          {onDetailClick && (
            <button onClick={(e) => { e.stopPropagation(); onDetailClick(); }}
              className="text-teal text-[10px] hover:underline">
              Details →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FleetCard;
