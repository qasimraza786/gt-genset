import { GensetUnit } from '@/data/gensets';
import ArcGauge from './ArcGauge';
import TelemetryTile from './TelemetryTile';
import StatusBadge from './StatusBadge';

interface TelemetryPanelProps {
  units: GensetUnit[];
  activeId: string;
  onSelectUnit: (id: string) => void;
}

const TelemetryPanel = ({ units, activeId, onSelectUnit }: TelemetryPanelProps) => {
  const unit = units.find(u => u.id === activeId) || units[0];
  const isOff = unit.status === 'Standby' || unit.status === 'Service';

  return (
    <div className="card-surface p-5 animate-fade-up" style={{ animationDelay: '300ms' }}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-[15px] font-medium text-foreground">{unit.id} — Live telemetry</div>
          <div className="text-[12px] text-muted-foreground">{unit.site} · {unit.controller} · {unit.engine}</div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={unit.status} pulse={unit.status === 'Running'} />
          <span className="text-[12px] text-muted-foreground">{unit.batteryVoltage} V battery</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-border mb-6">
        {units.map(u => (
          <button key={u.id} onClick={() => onSelectUnit(u.id)}
            className={`px-4 py-2.5 text-[13px] font-medium transition-colors border-b-2 -mb-px
              ${u.id === activeId ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'}`}>
            {u.id}
          </button>
        ))}
      </div>

      {/* Gauges row */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        <ArcGauge value={isOff ? 0 : unit.rpm} min={0} max={2000} label="Engine speed" unit="rpm"
          subtitle="Nominal: 1,500 rpm" ticks={[0, 500, 1000, 1500, 2000]} />
        <ArcGauge value={isOff ? 0 : unit.frequency} min={48} max={52} label="Frequency" unit="Hz"
          subtitle="Target: 50.0 Hz" color={unit.frequency > 51.5 || unit.frequency < 48.5 ? 'hsl(var(--warning))' : 'hsl(var(--primary))'}
          ticks={[48, 49, 50, 51, 52]} greenZone={[49.5, 50.5]} />
        <ArcGauge value={isOff ? 0 : unit.voltage} min={380} max={450} label="Generator voltage" unit="V L-L"
          subtitle="±5% spec = 393–437 V" color="hsl(var(--info))"
          ticks={[380, 400, 415, 430, 450]} />
      </div>

      {/* Tiles row */}
      <div className="grid grid-cols-3 gap-4">
        <TelemetryTile label="Oil Pressure" value={isOff && unit.oilPressure === 0 ? '— bar' : `${unit.oilPressure} bar`}
          badge="Normal" barValue={unit.oilPressure} barMax={7} annotation="Range: 3.5–6.0 bar" />
        <TelemetryTile label="Coolant Temperature" value={isOff && unit.coolantTemp === 0 ? '— °C' : `${unit.coolantTemp} °C`}
          badge="Normal" barValue={unit.coolantTemp} barMax={105} warningZone={95} annotation="Warning >95 °C" />
        <TelemetryTile label="Battery Voltage" value={`${unit.batteryVoltage} V`}
          badge="Normal" barValue={unit.batteryVoltage} barMax={30} annotation="Expected: 24–30 V" />
        <TelemetryTile label="Power Factor" value={isOff ? '—' : String(unit.powerFactor)}
          badge="Lagging" annotation="Ideal: 0.95–1.00" annotationColor="hsl(var(--info))" />
        <TelemetryTile label="Exhaust Temperature" value={isOff && unit.exhaustTemp === 0 ? '— °C' : `${unit.exhaustTemp} °C`}
          badge="Normal" barValue={unit.exhaustTemp} barMax={600} warningZone={500} annotation="Warning >500 °C" />
        <TelemetryTile label="Run Hours" value={`${unit.runHours.toLocaleString()} hrs`}
          badge={unit.hoursToService <= 100 ? 'Service due' : 'Normal'}
          barValue={unit.serviceIntervalHrs - unit.hoursToService} barMax={unit.serviceIntervalHrs}
          warningZone={unit.serviceIntervalHrs - 100}
          annotation={unit.hoursToService > 0 ? `${unit.hoursToService} hrs to service interval` : 'Overdue for service'}
          annotationColor={unit.hoursToService <= 100 ? 'hsl(var(--warning))' : undefined} />
      </div>
    </div>
  );
};

export default TelemetryPanel;
