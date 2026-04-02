import { useEffect, useState } from 'react';

interface ArcGaugeProps {
  value: number;
  min: number;
  max: number;
  label: string;
  unit: string;
  subtitle: string;
  color?: string;
  ticks?: number[];
  greenZone?: [number, number];
}

const ArcGauge = ({ value, min, max, label, unit, subtitle, color = '#00C896', ticks = [], greenZone }: ArcGaugeProps) => {
  const [animatedValue, setAnimatedValue] = useState(min);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedValue(value), 100);
    return () => clearTimeout(timer);
  }, [value]);

  const cx = 100, cy = 100, r = 75;
  const startAngle = 220;
  const endAngle = -40;
  const sweep = startAngle - endAngle; // 260 degrees
  const fraction = Math.max(0, Math.min(1, (animatedValue - min) / (max - min)));

  const polarToCartesian = (angle: number) => {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) };
  };

  const describeArc = (startA: number, endA: number) => {
    const start = polarToCartesian(startA);
    const end = polarToCartesian(endA);
    const largeArc = Math.abs(startA - endA) > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
  };

  const currentAngle = startAngle - fraction * sweep;
  const needleEnd = polarToCartesian(currentAngle);

  const formatValue = (v: number) => v >= 1000 ? v.toLocaleString() : String(v);

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 140" className="w-full max-w-[220px]">
        {/* Track */}
        <path d={describeArc(startAngle, endAngle)} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" strokeLinecap="round" />

        {/* Green zone */}
        {greenZone && (() => {
          const gStart = startAngle - ((greenZone[0] - min) / (max - min)) * sweep;
          const gEnd = startAngle - ((greenZone[1] - min) / (max - min)) * sweep;
          return <path d={describeArc(gStart, gEnd)} fill="none" stroke="rgba(0,200,150,0.15)" strokeWidth="10" strokeLinecap="round" />;
        })()}

        {/* Fill */}
        <path d={describeArc(startAngle, currentAngle)} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          style={{ transition: 'all 1.2s ease-out' }} />

        {/* Ticks */}
        {ticks.map(t => {
          const frac = (t - min) / (max - min);
          const angle = startAngle - frac * sweep;
          const outer = polarToCartesian(angle);
          const innerR = r - 14;
          const rad = (angle * Math.PI) / 180;
          const inner = { x: cx + innerR * Math.cos(rad), y: cy - innerR * Math.sin(rad) };
          const labelR = r + 12;
          const labelPos = { x: cx + labelR * Math.cos(rad), y: cy - labelR * Math.sin(rad) };
          return (
            <g key={t}>
              <line x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
              <text x={labelPos.x} y={labelPos.y} textAnchor="middle" dominantBaseline="middle"
                fill="rgba(255,255,255,0.35)" fontSize="8">{t}</text>
            </g>
          );
        })}

        {/* Needle */}
        <line x1={cx} y1={cy} x2={needleEnd.x} y2={needleEnd.y}
          stroke="white" strokeWidth="1.5" strokeLinecap="round"
          style={{ transition: 'all 1.2s ease-out' }} />
        <circle cx={cx} cy={cy} r="4" fill="#161B27" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />

        {/* Center text */}
        <text x={cx} y={cy + 22} textAnchor="middle" fill="white" fontSize="22" fontWeight="500">
          {formatValue(animatedValue)}
        </text>
        <text x={cx} y={cy + 36} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="11">
          {unit}
        </text>
      </svg>
      <div className="text-center mt-1">
        <div className="text-[13px] text-foreground font-medium">{label}</div>
        <div className="text-[11px] text-muted-foreground">{subtitle}</div>
      </div>
    </div>
  );
};

export default ArcGauge;
