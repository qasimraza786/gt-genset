import { GensetUnit } from '@/data/gensets';
import StatusBadge from './StatusBadge';

interface FleetCardProps {
  unit: GensetUnit;
  isActive: boolean;
  onClick: () => void;
  onDetailClick?: () => void;
}

const statusBarTop: Record<string, string> = {
  Running: '#00C896', Standby: '#F5A623', Service: '#EF4444',
};

const FleetCard = ({ unit, isActive, onClick, onDetailClick }: FleetCardProps) => {
  const fuelColor = unit.fuelPct > 50 ? '#00C896' : unit.fuelPct > 25 ? '#F5A623' : '#EF4444';
  const isOff = unit.status === 'Service';

  return (
    <div onClick={onClick}
      className="card-surface overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-[0_0_0_1px_rgba(0,200,150,0.3)]"
      style={isActive ? { borderColor: 'rgba(0,200,150,0.5)' } : {}}>
      {/* Top bar */}
      <div className="h-1" style={{ background: statusBarTop[unit.status] }} />
      <div className="p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[14px] font-medium" style={{ color: '#7C6DED' }}>{unit.id}</span>
          <StatusBadge status={unit.status} pulse={unit.status === 'Running'} />
        </div>
        <div className="text-[12px] text-muted-foreground mb-3">{unit.site}</div>

        {/* Fuel */}
        <div className="flex items-center justify-between text-[11px] mb-1">
          <span className="text-muted-foreground">Fuel</span>
          <span className="text-foreground font-medium">{unit.fuelPct}%</span>
        </div>
        <div className="w-full h-1.5 rounded-full mb-3" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${unit.fuelPct}%`, background: fuelColor }} />
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          {[
            { label: 'Power', value: `${unit.powerKW} kW` },
            { label: 'Run hours', value: `${unit.runHours.toLocaleString()} hrs` },
            { label: 'Coolant', value: isOff && unit.coolantTemp === 0 ? '— °C' : `${unit.coolantTemp} °C` },
            { label: 'Oil press.', value: isOff && unit.oilPressure === 0 ? '— bar' : `${unit.oilPressure} bar` },
          ].map(s => (
            <div key={s.label} className="card-inner p-2">
              <div className="text-[9px] text-muted-foreground">{s.label}</div>
              <div className="text-[12px] font-medium text-foreground">{s.value}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="text-[11px]" style={{ color: unit.status === 'Service' ? '#EF4444' : 'hsl(215 15% 55%)' }}>
            {unit.lastSeen}
          </div>
          {onDetailClick && (
            <button onClick={(e) => { e.stopPropagation(); onDetailClick(); }}
              className="text-teal text-[11px] hover:underline">
              View details →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FleetCard;
