import StatusBadge from './StatusBadge';

interface TelemetryTileProps {
  label: string;
  value: string;
  badge: 'Normal' | 'Lagging' | 'Service due';
  barValue?: number;
  barMax?: number;
  warningZone?: number;
  annotation?: string;
  annotationColor?: string;
}

const TelemetryTile = ({ label, value, badge, barValue, barMax, warningZone, annotation, annotationColor }: TelemetryTileProps) => {
  const pct = barValue !== undefined && barMax ? (barValue / barMax) * 100 : 0;
  const warnPct = warningZone !== undefined && barMax ? (warningZone / barMax) * 100 : 100;

  return (
    <div className="card-inner p-4">
      <div className="label-upper mb-2">{label}</div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[20px] font-medium text-foreground">{value}</span>
        <StatusBadge status={badge} />
      </div>
      {barMax !== undefined && (
        <div className="relative w-full h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
          {warningZone !== undefined && (
            <div className="absolute top-0 h-full rounded-r-full" style={{
              left: `${warnPct}%`, width: `${100 - warnPct}%`,
              background: badge === 'Service due' ? 'rgba(245,166,35,0.2)' : 'rgba(239,68,68,0.15)'
            }} />
          )}
          <div className="h-full rounded-full transition-all duration-1000" style={{
            width: `${Math.min(pct, 100)}%`,
            background: pct > warnPct ? '#F5A623' : '#00C896'
          }} />
        </div>
      )}
      {annotation && (
        <div className="text-[11px] mt-2" style={{ color: annotationColor || 'hsl(215 15% 55%)' }}>{annotation}</div>
      )}
    </div>
  );
};

export default TelemetryTile;
