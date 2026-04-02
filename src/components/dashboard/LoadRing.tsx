import { useEffect, useState } from 'react';
import { GensetUnit } from '@/data/gensets';

const LoadRing = ({ unit }: { unit: GensetUnit }) => {
  const [animated, setAnimated] = useState(0);
  const pct = unit.ratedKW > 0 ? (unit.powerKW / unit.ratedKW) * 100 : 0;

  useEffect(() => {
    const t = setTimeout(() => setAnimated(pct), 200);
    return () => clearTimeout(t);
  }, [pct]);

  const r = 70, stroke = 14;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (animated / 100) * circumference;

  return (
    <div className="card-surface p-5 animate-fade-up" style={{ animationDelay: '400ms' }}>
      <div className="text-[13px] font-medium text-foreground mb-4">Load output · {unit.id}</div>
      <div className="flex justify-center mb-4">
        <svg width="170" height="170" viewBox="0 0 170 170">
          <circle cx="85" cy="85" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
          <circle cx="85" cy="85" r={r} fill="none" stroke="#00C896" strokeWidth={stroke}
            strokeDasharray={circumference} strokeDashoffset={offset}
            strokeLinecap="round" transform="rotate(-90 85 85)"
            style={{ transition: 'stroke-dashoffset 1.2s ease-out' }} />
          <text x="85" y="78" textAnchor="middle" fill="white" fontSize="28" fontWeight="500">{Math.round(animated)}%</text>
          <text x="85" y="98" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="14">{unit.powerKW} kW</text>
          <text x="85" y="114" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="10">of {unit.ratedKW} kW rated</text>
        </svg>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="card-inner p-3 text-center">
          <div className="text-[10px] text-muted-foreground">Rated capacity</div>
          <div className="text-[13px] font-medium text-foreground">{unit.ratedKW} kW</div>
        </div>
        <div className="card-inner p-3 text-center">
          <div className="text-[10px] text-muted-foreground">Efficiency</div>
          <div className="text-[13px] font-medium text-foreground">{unit.efficiency}%</div>
        </div>
      </div>
    </div>
  );
};

export default LoadRing;
