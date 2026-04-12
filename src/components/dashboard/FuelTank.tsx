import { GensetUnit } from '@/data/gensets';

const FuelTank = ({ unit }: { unit: GensetUnit }) => {
  const pct = unit.fuelPct;
  const fillColor = pct > 50 ? 'hsl(var(--primary))' : pct > 25 ? 'hsl(var(--warning))' : 'hsl(var(--destructive))';
  const estRuntime = unit.consumptionRate > 0 ? (unit.fuelLitres / unit.consumptionRate).toFixed(1) : '—';

  const tankH = 180, tankW = 70, capW = 30, capH = 16, r = 12;
  const fillH = (pct / 100) * (tankH - 2 * r);
  const fillY = tankH - fillH - r + 10;

  return (
    <div className="card-surface p-5 animate-fade-up" style={{ animationDelay: '460ms' }}>
      <div className="text-[13px] font-medium text-foreground mb-4">Fuel status · {unit.id}</div>
      <div className="flex justify-center mb-3">
        <svg width={tankW + 40} height={tankH + capH + 20} viewBox={`0 0 ${tankW + 40} ${tankH + capH + 20}`}>
          {/* Cap */}
          <rect x={(tankW + 40 - capW) / 2} y={4} width={capW} height={capH} rx={4}
            fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
          {/* Tank body */}
          <rect x={20} y={capH + 8} width={tankW} height={tankH} rx={r}
            fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
          {/* Fill */}
          <clipPath id="tankClip">
            <rect x={21} y={capH + 9} width={tankW - 2} height={tankH - 2} rx={r - 1} />
          </clipPath>
          <rect x={21} y={fillY + capH - 2} width={tankW - 2} height={fillH + r + 2}
            fill={fillColor} opacity={0.6} clipPath="url(#tankClip)"
            style={{ transition: 'all 1s ease-out' }} />
          {/* Dashed lines */}
          {[25, 50, 75].map(level => {
            const ly = capH + 8 + tankH - (level / 100) * (tankH - 2 * r) - r;
            return (
              <g key={level}>
                <line x1={22} y1={ly} x2={tankW + 18} y2={ly}
                  stroke="hsl(var(--border))" strokeWidth="0.5" strokeDasharray="3 3" />
                <text x={tankW + 28} y={ly + 3} fill="hsl(var(--muted-foreground))" fontSize="9">{level}%</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="text-center text-[12px] text-muted-foreground mb-4">{unit.fuelLitres} L of {unit.tankCapacity} L</div>
      <div className="grid grid-cols-2 gap-2">
        <div className="card-inner p-2.5 text-center">
          <div className="text-[10px] text-muted-foreground">Volume</div>
          <div className="text-[12px] font-medium text-foreground">{unit.fuelLitres} L</div>
        </div>
        <div className="card-inner p-2.5 text-center">
          <div className="text-[10px] text-muted-foreground">Consumption</div>
          <div className="text-[12px] font-medium text-foreground">{unit.consumptionRate} L/hr</div>
        </div>
        <div className="card-inner p-2.5 text-center" style={{ background: unit.consumptionRate > 0 ? 'hsl(var(--warning) / 0.1)' : undefined }}>
          <div className="text-[10px] text-muted-foreground">Est. runtime</div>
          <div className="text-[12px] font-medium" style={{ color: unit.consumptionRate > 0 ? 'hsl(var(--warning))' : undefined }}>~{estRuntime} hrs</div>
        </div>
        <div className="card-inner p-2.5 text-center">
          <div className="text-[10px] text-muted-foreground">Refuel at</div>
          <div className="text-[12px] font-medium text-foreground">25%</div>
        </div>
      </div>
    </div>
  );
};

export default FuelTank;
