import { AlertTriangle, ShieldAlert, Eye, CheckCircle2, TrendingDown, Fuel, Clock } from 'lucide-react';
import { fuelTheftEvents, FuelTheftEvent, gensets } from '@/data/gensets';

const severityColors: Record<string, string> = {
  Critical: 'hsl(var(--destructive))',
  High: 'hsl(var(--warning))',
  Medium: 'hsl(var(--info))',
};

const statusIcons: Record<string, React.ReactNode> = {
  Active: <ShieldAlert size={14} className="text-destructive" />,
  Investigated: <Eye size={14} className="text-warning" />,
  Cleared: <CheckCircle2 size={14} className="text-primary" />,
};

const FuelTheftPanel = () => {
  const activeEvents = fuelTheftEvents.filter(e => e.status === 'Active');
  const totalLoss = fuelTheftEvents.reduce((s, e) => s + e.discrepancyLitres, 0);
  const totalCostLoss = fuelTheftEvents.reduce((s, e) => {
    const unit = gensets.find(g => g.id === e.unitId);
    return s + e.discrepancyLitres * (unit?.fuelCostPerLitre || 290);
  }, 0);

  return (
    <div className="space-y-4">
      {/* KPI Summary */}
      <div className="grid grid-cols-4 gap-3">
        <div className="card-surface p-4 border-l-4 border-l-destructive">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Active Alerts</div>
          <div className="text-[24px] font-bold text-destructive">{activeEvents.length}</div>
        </div>
        <div className="card-surface p-4 border-l-4 border-l-warning">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Events</div>
          <div className="text-[24px] font-bold text-foreground">{fuelTheftEvents.length}</div>
        </div>
        <div className="card-surface p-4 border-l-4 border-l-info">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Fuel Loss</div>
          <div className="text-[24px] font-bold text-foreground">{totalLoss} L</div>
        </div>
        <div className="card-surface p-4 border-l-4 border-l-primary">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Cost Impact</div>
          <div className="text-[24px] font-bold text-foreground">₨{(totalCostLoss / 1000).toFixed(0)}k</div>
        </div>
      </div>

      {/* How it works — honest disclaimer */}
      <div className="card-surface p-4 border-l-4 border-l-warning">
        <div className="flex items-center gap-2 mb-2">
          <TrendingDown size={14} className="text-warning" />
          <span className="text-[13px] font-semibold text-foreground">Fuel Anomaly Detection (±10% tolerance)</span>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          Standard controller fuel senders are resistive float gauges with <strong>±5–10% accuracy</strong> and 1% resolution.
          This panel flags <strong>anomalies</strong> where actual tank level falls outside the expected band derived from
          engine load × estimated burn rate × runtime. Small-volume theft (&lt;50 L on a 1000 L tank) is below the noise
          floor and will not be detected. For litre-accurate theft detection, install a capacitive fuel probe
          (Technoton DUT-E, Escort TD) wired to a separate ADC.
        </p>
      </div>

      {/* Events Table */}
      <div className="card-surface p-4">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle size={14} className="text-warning" />
          <span className="text-[13px] font-semibold text-foreground">Anomaly Events</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 text-muted-foreground font-medium">Unit</th>
                <th className="text-left py-2 text-muted-foreground font-medium">Timestamp</th>
                <th className="text-right py-2 text-muted-foreground font-medium">Expected</th>
                <th className="text-right py-2 text-muted-foreground font-medium">Actual</th>
                <th className="text-right py-2 text-muted-foreground font-medium">Loss (L)</th>
                <th className="text-right py-2 text-muted-foreground font-medium">Cost (₨)</th>
                <th className="text-center py-2 text-muted-foreground font-medium">Severity</th>
                <th className="text-center py-2 text-muted-foreground font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {fuelTheftEvents.map(evt => {
                const unit = gensets.find(g => g.id === evt.unitId);
                const cost = evt.discrepancyLitres * (unit?.fuelCostPerLitre || 290);
                return (
                  <tr key={evt.id} className={`border-b border-border/50 ${evt.status === 'Active' ? 'bg-destructive/5' : ''}`}>
                    <td className="py-2.5 font-medium text-foreground">{evt.unitId}</td>
                    <td className="py-2.5 text-muted-foreground">{evt.timestamp}</td>
                    <td className="py-2.5 text-right text-foreground">{evt.expectedLevel}%</td>
                    <td className="py-2.5 text-right font-semibold" style={{ color: severityColors[evt.severity] }}>{evt.actualLevel}%</td>
                    <td className="py-2.5 text-right font-semibold text-destructive">{evt.discrepancyLitres}</td>
                    <td className="py-2.5 text-right text-foreground">₨{cost.toLocaleString()}</td>
                    <td className="py-2.5 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                        style={{ backgroundColor: `${severityColors[evt.severity]}20`, color: severityColors[evt.severity] }}>
                        {evt.severity}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <div className="flex items-center justify-center gap-1">
                        {statusIcons[evt.status]}
                        <span className="text-[10px] text-muted-foreground">{evt.status}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FuelTheftPanel;
