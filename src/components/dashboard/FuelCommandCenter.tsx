import { Fuel, AlertTriangle, Droplets, Timer, TrendingDown, Truck } from 'lucide-react';
import { gensets, GensetUnit } from '@/data/gensets';

interface FuelCommandCenterProps {
  onSelectUnit: (id: string) => void;
  activeUnit: string;
}

const fuelColor = (pct: number) => pct > 50 ? '#00C896' : pct > 25 ? '#F5A623' : '#EF4444';
const fuelBg = (pct: number) => pct > 50 ? 'rgba(0,200,150,0.12)' : pct > 25 ? 'rgba(245,166,35,0.12)' : 'rgba(239,68,68,0.12)';

const TankMini = ({ unit, isActive, onClick }: { unit: GensetUnit; isActive: boolean; onClick: () => void }) => {
  const color = fuelColor(unit.fuelPct);
  const estHrs = unit.consumptionRate > 0 ? (unit.fuelLitres / unit.consumptionRate).toFixed(1) : '—';
  const isRunning = unit.status === 'Running';

  return (
    <div onClick={onClick}
      className="card-surface p-0 overflow-hidden cursor-pointer transition-all duration-200"
      style={isActive ? { borderColor: 'rgba(0,200,150,0.4)' } : {}}>
      {/* Fuel level header band */}
      <div className="relative h-3 w-full" style={{ background: 'rgba(255,255,255,0.04)' }}>
        <div className="h-full transition-all duration-1000" style={{ width: `${unit.fuelPct}%`, background: color, opacity: 0.7 }} />
      </div>

      <div className="p-4">
        {/* Unit ID + Status */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-medium" style={{ color: '#7C6DED' }}>{unit.id}</span>
            <span className="text-[10px] text-muted-foreground">{unit.site}</span>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium"
            style={{ background: fuelBg(unit.fuelPct), color }}>
            {unit.fuelPct <= 30 && <AlertTriangle size={10} />}
            {unit.fuelPct}%
          </div>
        </div>

        {/* Visual tank bar — tall vertical */}
        <div className="relative mx-auto w-full mb-3">
          <div className="w-full h-28 rounded-lg relative overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            {/* Fuel fill from bottom */}
            <div className="absolute bottom-0 left-0 right-0 transition-all duration-1000 rounded-b-lg"
              style={{ height: `${unit.fuelPct}%`, background: `linear-gradient(to top, ${color}40, ${color}15)` }}>
              {/* Animated ripple line at top of fuel */}
              <div className="absolute top-0 left-0 right-0 h-px" style={{ background: color, opacity: 0.6 }} />
            </div>
            {/* Dashed reference lines */}
            {[25, 50, 75].map(lvl => (
              <div key={lvl} className="absolute left-0 right-0 flex items-center" style={{ bottom: `${lvl}%` }}>
                <div className="flex-1 border-t border-dashed" style={{ borderColor: 'rgba(255,255,255,0.08)' }} />
                <span className="text-[8px] px-1" style={{ color: 'rgba(255,255,255,0.2)' }}>{lvl}%</span>
              </div>
            ))}
            {/* Center volume text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[20px] font-medium text-foreground">{unit.fuelLitres}</span>
              <span className="text-[10px] text-muted-foreground">of {unit.tankCapacity} L</span>
            </div>
          </div>
        </div>

        {/* Fuel metrics */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <TrendingDown size={11} /> Burn rate
            </div>
            <span className="text-[12px] font-medium" style={{ color: isRunning ? '#378ADD' : 'hsl(215 15% 55%)' }}>
              {isRunning ? `${unit.consumptionRate} L/hr` : 'Idle'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Timer size={11} /> Est. runtime
            </div>
            <span className="text-[12px] font-medium" style={{
              color: isRunning ? (Number(estHrs) < 8 ? '#EF4444' : Number(estHrs) < 18 ? '#F5A623' : '#00C896') : 'hsl(215 15% 55%)'
            }}>
              {isRunning ? `${estHrs} hrs` : '—'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Fuel size={11} /> Daily burn
            </div>
            <span className="text-[12px] font-medium text-foreground">
              {isRunning ? `~${Math.round(unit.consumptionRate * 24)} L/day` : '—'}
            </span>
          </div>
        </div>

        {/* Refuel urgency bar */}
        {unit.fuelPct <= 50 && (
          <div className="mt-3 p-2 rounded-lg flex items-center gap-2" style={{ background: fuelBg(unit.fuelPct) }}>
            <AlertTriangle size={12} style={{ color }} />
            <span className="text-[10px] font-medium" style={{ color }}>
              {unit.fuelPct <= 25 ? 'Refuel immediately' : 'Schedule refuel'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

const FuelCommandCenter = ({ onSelectUnit, activeUnit }: FuelCommandCenterProps) => {
  const totalFuel = gensets.reduce((s, g) => s + g.fuelLitres, 0);
  const totalCap = gensets.reduce((s, g) => s + g.tankCapacity, 0);
  const unitsBelowThreshold = gensets.filter(g => g.fuelPct < 50);

  return (
    <div className="card-surface p-5 animate-fade-up" style={{ animationDelay: '200ms' }}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0,200,150,0.12)' }}>
            <Droplets size={18} className="text-teal" />
          </div>
          <div>
            <div className="text-[15px] font-medium text-foreground">Fuel Command Center</div>
            <div className="text-[11px] text-muted-foreground">
              Fleet total: {totalFuel.toLocaleString()} L of {totalCap.toLocaleString()} L
              {unitsBelowThreshold.length > 0 && (
                <span className="ml-2" style={{ color: '#F5A623' }}>
                  · {unitsBelowThreshold.length} unit{unitsBelowThreshold.length > 1 ? 's' : ''} need refueling
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Truck size={14} className="text-muted-foreground" />
          <span className="text-[11px] text-muted-foreground">Last delivery: 2 days ago</span>
        </div>
      </div>

      {/* Fleet fuel overview bar */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[11px] text-muted-foreground">Fleet fuel level</span>
          <span className="text-[12px] font-medium text-foreground">{Math.round((totalFuel / totalCap) * 100)}%</span>
        </div>
        <div className="h-3 rounded-full overflow-hidden flex gap-0.5" style={{ background: 'rgba(255,255,255,0.04)' }}>
          {gensets.map(g => (
            <div key={g.id} className="h-full transition-all duration-1000 relative group first:rounded-l-full last:rounded-r-full"
              style={{ width: `${(g.tankCapacity / totalCap) * 100}%` }}>
              <div className="h-full rounded-sm" style={{
                width: `${g.fuelPct}%`,
                background: fuelColor(g.fuelPct),
                opacity: 0.7,
              }} />
            </div>
          ))}
        </div>
        <div className="flex mt-1.5 gap-3">
          {gensets.map(g => (
            <div key={g.id} className="flex items-center gap-1 text-[9px] text-muted-foreground">
              <span className="w-2 h-2 rounded-sm" style={{ background: fuelColor(g.fuelPct) }} />
              {g.id} ({g.fuelPct}%)
            </div>
          ))}
        </div>
      </div>

      {/* Individual tank cards */}
      <div className="grid grid-cols-4 gap-4">
        {gensets.map(g => (
          <TankMini key={g.id} unit={g} isActive={g.id === activeUnit} onClick={() => onSelectUnit(g.id)} />
        ))}
      </div>
    </div>
  );
};

export default FuelCommandCenter;
