import StatusBadge from './StatusBadge';
import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface TelemetryTileProps {
  label: string;
  value: string;
  badge: 'Normal' | 'Lagging' | 'Service due';
  barValue?: number;
  barMax?: number;
  warningZone?: number;
  annotation?: string;
  annotationColor?: string;
  info?: string;
}

const TILE_INFO: Record<string, string> = {
  'Oil Pressure': 'Engine lubrication oil pressure measured by transducer on the engine oil gallery. Normal range: 3.5–6.0 bar at operating RPM. Below 2.0 bar while running triggers critical alarm. Read via Modbus from controller.',
  'Coolant Temperature': 'Engine coolant water temperature measured by NTC thermistor in the engine block. Normal: 75–90°C. Above 95°C = pre-start check fails. Above 105°C = controller triggers automatic shutdown.',
  'Battery Voltage': 'Starter battery DC voltage at terminals. Expected: 24–30V for 24V systems. Below 24V = cranking may fail and remote start is blocked. Also indicates charge alternator health.',
  'Power Factor': 'Ratio of real power (kW) to apparent power (kVA). Ideal: 0.95–1.00. Low PF means reactive loads are drawing current without doing useful work. Causes higher fuel consumption per kW delivered.',
  'Exhaust Temperature': 'Temperature of exhaust gases leaving the turbo/manifold. Measured by thermocouple. Normal: 300–450°C under load. Above 500°C indicates possible overloading, turbo issues, or injector problems.',
  'Run Hours': 'Total accumulated engine running hours since commissioning. Drives maintenance scheduling — oil change every 250h, filters every 500h, major service every 1000h. Compare against service interval to see time remaining.',
};

const TelemetryTile = ({ label, value, badge, barValue, barMax, warningZone, annotation, annotationColor, info }: TelemetryTileProps) => {
  const pct = barValue !== undefined && barMax ? (barValue / barMax) * 100 : 0;
  const warnPct = warningZone !== undefined && barMax ? (warningZone / barMax) * 100 : 100;
  const tileInfo = info || TILE_INFO[label];

  return (
    <div className="card-inner p-4 group relative">
      <div className="flex items-center justify-between mb-2">
        <div className="label-upper flex items-center gap-1.5">
          {label}
          {tileInfo && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="opacity-0 group-hover:opacity-70 hover:!opacity-100 transition-opacity p-0.5 rounded-full hover:bg-secondary/50">
                  <Info size={11} className="text-muted-foreground" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[280px] text-[11px] leading-relaxed p-3">
                <p className="font-semibold text-foreground mb-1">{label}</p>
                <p className="text-muted-foreground">{tileInfo}</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[20px] font-medium text-foreground">{value}</span>
        <StatusBadge status={badge} />
      </div>
      {barMax !== undefined && (
        <div className="relative w-full h-1.5 rounded-full bg-muted">
          {warningZone !== undefined && (
            <div className="absolute top-0 h-full rounded-r-full" style={{
              left: `${warnPct}%`, width: `${100 - warnPct}%`,
              background: badge === 'Service due' ? 'hsl(var(--warning) / 0.2)' : 'hsl(var(--destructive) / 0.15)'
            }} />
          )}
          <div className="h-full rounded-full transition-all duration-1000" style={{
            width: `${Math.min(pct, 100)}%`,
            background: pct > warnPct ? 'hsl(var(--warning))' : 'hsl(var(--primary))'
          }} />
        </div>
      )}
      {annotation && (
        <div className="text-[11px] mt-2" style={{ color: annotationColor || 'hsl(var(--muted-foreground))' }}>{annotation}</div>
      )}
    </div>
  );
};

export default TelemetryTile;
