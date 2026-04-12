import { useEffect, useState, useRef } from 'react';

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
  const animRef = useRef<number>(0);

  useEffect(() => {
    const start = animatedValue;
    const end = value;
    const duration = 1400;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * eased;
      setAnimatedValue(current);
      if (progress < 1) animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [value]);

  const cx = 120, cy = 110, r = 82;
  const trackWidth = 16;
  const startAngle = 225;
  const endAngle = -45;
  const sweep = startAngle - endAngle; // 270 degrees
  const fraction = Math.max(0, Math.min(1, (animatedValue - min) / (max - min)));

  const polarToCartesian = (angle: number, radius: number = r) => {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy - radius * Math.sin(rad) };
  };

  const describeArc = (startA: number, endA: number, radius: number = r) => {
    const start = polarToCartesian(startA, radius);
    const end = polarToCartesian(endA, radius);
    const largeArc = Math.abs(startA - endA) > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 0 ${end.x} ${end.y}`;
  };

  const currentAngle = startAngle - fraction * sweep;
  const needleTip = polarToCartesian(currentAngle, r - 4);
  const needleBase1 = polarToCartesian(currentAngle + 90, 5);
  const needleBase2 = polarToCartesian(currentAngle - 90, 5);

  const formatValue = (v: number) => {
    if (v >= 1000) return v.toLocaleString(undefined, { maximumFractionDigits: 0 });
    if (Number.isInteger(v)) return String(v);
    return v.toFixed(1);
  };

  // Segmented track: divide the arc into small segments for a modern look
  const segmentCount = 60;
  const segmentGap = 1.2; // degrees gap between segments
  const segmentSweep = (sweep - segmentGap * segmentCount) / segmentCount;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 240 160" className="w-full max-w-[260px]">
        <defs>
          {/* Glow filter for the active fill */}
          <filter id={`glow-${label.replace(/\s/g, '')}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          {/* Gradient for active arc */}
          <linearGradient id={`arcGrad-${label.replace(/\s/g, '')}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="1" />
            <stop offset="100%" stopColor={color} stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* Background segments */}
        {Array.from({ length: segmentCount }).map((_, i) => {
          const segStart = startAngle - i * (segmentSweep + segmentGap);
          const segEnd = segStart - segmentSweep;
          const segFrac = i / segmentCount;
          const isInFill = segFrac <= fraction;
          const isInGreen = greenZone
            ? segFrac >= (greenZone[0] - min) / (max - min) && segFrac <= (greenZone[1] - min) / (max - min)
            : false;

          return (
            <path key={i}
              d={describeArc(segStart, segEnd)}
              fill="none"
              stroke={isInFill ? color : isInGreen ? `${color}50` : 'hsl(var(--muted))'}
              strokeWidth={isInFill ? trackWidth : trackWidth - 2}
              strokeLinecap="round"
              opacity={isInFill ? (0.5 + 0.5 * (i / segmentCount)) : 1}
            />
          );
        })}

        {/* Outer glow arc for filled section */}
        {fraction > 0.01 && (
          <path
            d={describeArc(startAngle, currentAngle)}
            fill="none"
            stroke={color}
            strokeWidth={trackWidth + 6}
            strokeLinecap="round"
            opacity={0.08}
            filter={`url(#glow-${label.replace(/\s/g, '')})`}
          />
        )}

        {/* Major tick marks (outer) */}
        {ticks.map(t => {
          const frac = (t - min) / (max - min);
          const angle = startAngle - frac * sweep;
          const outerP = polarToCartesian(angle, r + trackWidth / 2 + 4);
          const innerP = polarToCartesian(angle, r + trackWidth / 2 + 10);
          const labelP = polarToCartesian(angle, r + trackWidth / 2 + 20);
          return (
            <g key={t}>
              <line x1={outerP.x} y1={outerP.y} x2={innerP.x} y2={innerP.y}
                stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeLinecap="round" />
              <text x={labelP.x} y={labelP.y} textAnchor="middle" dominantBaseline="middle"
                fill="hsl(var(--muted-foreground))" fontSize="8.5" fontWeight="500">{t >= 1000 ? `${t / 1000}k` : t}</text>
            </g>
          );
        })}

        {/* Needle — tapered triangle */}
        <polygon
          points={`${needleTip.x},${needleTip.y} ${needleBase1.x},${needleBase1.y} ${needleBase2.x},${needleBase2.y}`}
          fill="hsl(var(--foreground))"
          opacity={0.8}
        />
        {/* Center hub */}
        <circle cx={cx} cy={cy} r="8" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="2" />
        <circle cx={cx} cy={cy} r="3" fill={color} opacity={0.8} />

        {/* Center value text */}
        <text x={cx} y={cy + 30} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="26" fontWeight="500" fontFamily="Inter, sans-serif">
          {formatValue(animatedValue)}
        </text>
        <text x={cx} y={cy + 45} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="12" fontFamily="Inter, sans-serif"
          letterSpacing="0.05em">
          {unit}
        </text>

        {/* Min/Max labels at arc ends */}
        {(() => {
          const minP = polarToCartesian(startAngle, r - trackWidth / 2 - 10);
          const maxP = polarToCartesian(endAngle, r - trackWidth / 2 - 10);
          return (
            <>
              <text x={minP.x} y={minP.y} textAnchor="middle" dominantBaseline="middle"
                fill="hsl(var(--muted-foreground))" fontSize="9">{min}</text>
              <text x={maxP.x} y={maxP.y} textAnchor="middle" dominantBaseline="middle"
                fill="hsl(var(--muted-foreground))" fontSize="9">{max >= 1000 ? `${max / 1000}k` : max}</text>
            </>
          );
        })()}
      </svg>

      {/* Label area below */}
      <div className="text-center -mt-1">
        <div className="text-[13px] text-foreground font-medium">{label}</div>
        <div className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</div>
      </div>
    </div>
  );
};

export default ArcGauge;
