import { Fuel, AlertTriangle, Timer, TrendingDown, Droplets } from 'lucide-react';
import { gensets, GensetUnit } from '@/data/gensets';

interface FuelCommandCenterProps {
  onSelectUnit: (id: string) => void;
  activeUnit: string;
}

const fuelColor = (pct: number) => pct > 50 ? 'hsl(var(--primary))' : pct > 25 ? 'hsl(var(--warning))' : 'hsl(var(--destructive))';
const fuelBg = (pct: number) => pct > 50 ? 'rgba(0,200,150,0.10)' : pct > 25 ? 'rgba(245,166,35,0.10)' : 'rgba(239,68,68,0.10)';

const TankMini = ({ unit, isActive, onClick }: { unit: GensetUnit; isActive: boolean; onClick: () => void }) => {
  const color = fuelColor(unit.fuelPct);
  const isRunning = unit.status === 'Running';
  const estHrs = unit.consumptionRate > 0 ? (unit.fuelLitres / unit.consumptionRate).toFixed(1) : '—';

  return (
    <div onClick={onClick}
      className={`card-surface p-0 overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-[0_0_0_1px_hsl(var(--primary)/0.3)] ${isActive ? 'ring-1 ring-primary/40' : ''}`}>
      {/* Fuel level header band */}
      <div className="relative h-2 w-full bg-secondary">
        <div className="h-full transition-all duration-1000" style={{ width: `${unit.fuelPct}%`, background: color, opacity: 0.7 }} />
      </div>

      <div className="p-3.5">
        {/* Unit ID + fuel % */}
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[13px] font-medium text-purple">{unit.id}</span>
          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium"
            style={{ background: fuelBg(unit.fuelPct), color }}>
            {unit.fuelPct <= 30 && <AlertTriangle size={9} />}
            {unit.fuelPct}%
          </div>
        </div>

        {/* Simple tank visualization */}
        <div className="w-full h-20 rounded-lg relative overflow-hidden bg-secondary border border-border mb-2.5">
          <div className="absolute bottom-0 left-0 right-0 transition-all duration-1000 rounded-b-lg"
            style={{ height: `${unit.fuelPct}%`, background: `linear-gradient(to top, ${color}40, ${color}10)` }}>
            <div className="absolute top-0 left-0 right-0 h-px" style={{ background: color, opacity: 0.5 }} />
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[16px] font-medium text-foreground">{unit.fuelLitres} L</span>
          </div>
        </div>

        {/* Key metrics only */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1 text-muted-foreground"><TrendingDown size={10} /> Burn</span>
            <span className="font-medium" style={{ color: isRunning ? 'hsl(var(--info))' : 'hsl(var(--muted-foreground))' }}>
              {isRunning ? `${unit.consumptionRate} L/hr` : 'Idle'}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1 text-muted-foreground"><Timer size={10} /> Runtime</span>
            <span className="font-medium" style={{
              color: isRunning ? (Number(estHrs) < 8 ? 'hsl(var(--destructive))' : Number(estHrs) < 18 ? 'hsl(var(--warning))' : 'hsl(var(--primary))') : 'hsl(var(--muted-foreground))'
            }}>
              {isRunning ? `${estHrs} hrs` : '—'}
            </span>
          </div>
        </div>

        {/* Refuel alert — only critical */}
        {unit.fuelPct <= 25 && (
          <div className="mt-2.5 p-1.5 rounded-md flex items-center gap-1.5" style={{ background: fuelBg(unit.fuelPct) }}>
            <AlertTriangle size={10} style={{ color }} />
            <span className="text-[9px] font-medium" style={{ color }}>Refuel immediately</span>
          </div>
        )}
      </div>
    </div>
  );
};

const FuelCommandCenter = ({ onSelectUnit, activeUnit }: FuelCommandCenterProps) => {
  const totalFuel = gensets.reduce((s, g) => s + g.fuelLitres, 0);
  const totalCap = gensets.reduce((s, g) => s + g.tankCapacity, 0);

  return (
    <div className="card-surface p-5 animate-fade-up" style={{ animationDelay: '150ms' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary/10">
            <Droplets size={16} className="text-primary" />
          </div>
          <div>
            <div className="text-[14px] font-medium text-foreground">Fuel Command Center</div>
            <div className="text-[11px] text-muted-foreground">
              {totalFuel.toLocaleString()} / {totalCap.toLocaleString()} L · {Math.round((totalFuel / totalCap) * 100)}% fleet capacity
            </div>
          </div>
        </div>
      </div>

      {/* Fleet fuel bar — compact */}
      <div className="h-2.5 rounded-full overflow-hidden flex gap-px mb-4 bg-secondary">
        {gensets.map(g => (
          <div key={g.id} className="h-full first:rounded-l-full last:rounded-r-full"
            style={{ width: `${(g.tankCapacity / totalCap) * 100}%` }}>
            <div className="h-full rounded-sm" style={{ width: `${g.fuelPct}%`, background: fuelColor(g.fuelPct), opacity: 0.7 }} />
          </div>
        ))}
      </div>

      {/* Individual tank cards */}
      <div className="grid grid-cols-4 gap-3">
        {gensets.map(g => (
          <TankMini key={g.id} unit={g} isActive={g.id === activeUnit} onClick={() => onSelectUnit(g.id)} />
        ))}
      </div>
    </div>
  );
};

export default FuelCommandCenter;
