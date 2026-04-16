import { useMemo } from 'react';
import {
  type MainsStatus, type EngineStatus,
  type BreakerState, type LoadSource, type LogicalCommand,
} from '@/data/controllerProfiles';
import { type GensetUnit } from '@/data/gensets';
import { CheckCircle2, XCircle, Thermometer, Droplets, Zap, Fuel, AlertTriangle, Radio, Shield } from 'lucide-react';

// ─── Mains Status Badge ───
export function MainsStatusBadge({ status, since }: { status: MainsStatus; since?: string }) {
  const config: Record<MainsStatus, { bg: string; text: string; label: string }> = {
    OK: { bg: 'bg-primary/10 border-primary/20', text: 'text-primary', label: 'Utility supplying' },
    FAILED: { bg: 'bg-destructive/10 border-destructive/20', text: 'text-destructive', label: `Outage${since ? ` for ${since}` : ''}` },
    RETURNING: { bg: 'bg-warning/10 border-warning/20', text: 'text-warning', label: 'Verifying stability' },
    STABLE: { bg: 'bg-primary/10 border-primary/20', text: 'text-primary', label: 'Mains stable' },
  };
  const c = config[status];
  return (
    <div className={`px-3 py-1.5 rounded-lg border ${c.bg} flex items-center gap-2`}>
      <span className={`w-2 h-2 rounded-full ${status === 'FAILED' ? 'bg-destructive animate-pulse' : status === 'RETURNING' ? 'bg-warning animate-pulse' : 'bg-primary'}`} />
      <span className={`text-[12px] font-semibold ${c.text}`}>{c.label}</span>
    </div>
  );
}

// ─── Load Source Pill ───
export function LoadSourcePill({ source }: { source: LoadSource }) {
  const config: Record<LoadSource, { bg: string; label: string }> = {
    MAINS: { bg: 'bg-info/15 text-info border-info/25', label: 'LOAD ON: MAINS' },
    GENSET: { bg: 'bg-primary/15 text-primary border-primary/25', label: 'LOAD ON: GENSET' },
    NONE: { bg: 'bg-muted text-muted-foreground border-border', label: 'LOAD: NONE' },
  };
  const c = config[source];
  return <span className={`px-3 py-1.5 rounded-lg border text-[12px] font-bold ${c.bg}`}>{c.label}</span>;
}

// ─── Breaker SVG Diagram ───
export function BreakerDiagram({ mcb, gcb, mainsOk, genRunning }: {
  mcb: BreakerState; gcb: BreakerState; mainsOk: boolean; genRunning: boolean;
}) {
  const bothClosed = mcb === 'CLOSED' && gcb === 'CLOSED';
  const mainsFlow = mcb === 'CLOSED' && mainsOk;
  const genFlow = gcb === 'CLOSED' && genRunning;

  const breakerColor = (state: BreakerState, active: boolean) =>
    state === 'FAULT' ? 'hsl(var(--destructive))' :
    state === 'CLOSED' && active ? 'hsl(var(--primary))' :
    state === 'CLOSED' ? 'hsl(var(--muted-foreground))' :
    'hsl(var(--muted-foreground)/0.4)';

  const breakerFill = (state: BreakerState, active: boolean) =>
    state === 'FAULT' ? 'hsl(var(--destructive)/0.15)' :
    state === 'CLOSED' && active ? 'hsl(var(--primary)/0.12)' :
    'hsl(var(--muted)/0.15)';

  return (
    <div className="relative">
      {bothClosed && (
        <div className="absolute -top-9 left-0 right-0 text-center z-10">
          <span className="px-4 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-[11px] font-bold animate-pulse inline-flex items-center gap-1.5">
            <AlertTriangle size={13} /> INTERLOCK FAILURE — Both breakers closed
          </span>
        </div>
      )}
      <svg viewBox="0 0 520 90" className="w-full h-[70px]">
        <rect x="5" y="25" width="85" height="35" rx="6" fill={mainsOk ? 'hsl(var(--info)/0.12)' : 'hsl(var(--muted)/0.2)'} stroke={mainsOk ? 'hsl(var(--info))' : 'hsl(var(--muted-foreground)/0.4)'} strokeWidth="1.5" />
        <text x="47" y="47" textAnchor="middle" fill={mainsOk ? 'hsl(var(--info))' : 'hsl(var(--muted-foreground))'} fontSize="10" fontWeight="700">UTILITY</text>

        <line x1="90" y1="42" x2="165" y2="42" stroke={mainsFlow ? 'hsl(var(--info))' : 'hsl(var(--muted-foreground)/0.3)'} strokeWidth="2.5"
          strokeDasharray={mainsFlow ? '6 3' : '4 4'}>
          {mainsFlow && <animate attributeName="stroke-dashoffset" from="18" to="0" dur="0.8s" repeatCount="indefinite" />}
        </line>

        <rect x="165" y="25" width="55" height="35" rx="5" fill={breakerFill(mcb, mainsFlow)} stroke={breakerColor(mcb, mainsFlow)} strokeWidth="1.5" />
        <text x="192" y="40" textAnchor="middle" fill={breakerColor(mcb, mainsFlow)} fontSize="9" fontWeight="700">MCB</text>
        <text x="192" y="53" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7">{mcb}</text>

        <line x1="220" y1="42" x2="300" y2="42" stroke="hsl(var(--foreground)/0.6)" strokeWidth="3" />
        <rect x="247" y="30" width="45" height="24" rx="4" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="1.5" />
        <text x="269" y="46" textAnchor="middle" fill="hsl(var(--foreground))" fontSize="9" fontWeight="700">BUS</text>

        <line x1="300" y1="42" x2="355" y2="42" stroke="hsl(var(--foreground)/0.6)" strokeWidth="3" />

        <rect x="355" y="25" width="55" height="35" rx="5" fill={breakerFill(gcb, genFlow)} stroke={breakerColor(gcb, genFlow)} strokeWidth="1.5" />
        <text x="382" y="40" textAnchor="middle" fill={breakerColor(gcb, genFlow)} fontSize="9" fontWeight="700">GCB</text>
        <text x="382" y="53" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7">{gcb}</text>

        <line x1="410" y1="42" x2="430" y2="42" stroke={genFlow ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground)/0.3)'} strokeWidth="2.5"
          strokeDasharray={genFlow ? '6 3' : '4 4'}>
          {genFlow && <animate attributeName="stroke-dashoffset" from="0" to="18" dur="0.8s" repeatCount="indefinite" />}
        </line>

        <rect x="430" y="25" width="85" height="35" rx="6" fill={genRunning ? 'hsl(var(--primary)/0.12)' : 'hsl(var(--muted)/0.2)'} stroke={genRunning ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground)/0.4)'} strokeWidth="1.5" />
        <text x="472" y="47" textAnchor="middle" fill={genRunning ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} fontSize="10" fontWeight="700">GENSET</text>
      </svg>
    </div>
  );
}

// ─── Transfer Sequence Stepper ───
export interface TransferStep {
  label: string;
  status: 'done' | 'active' | 'pending';
}

export function TransferStepper({ steps }: { steps: TransferStep[] }) {
  if (steps.length === 0) return null;
  return (
    <div className="flex items-center gap-1 overflow-x-auto py-2 px-1">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center gap-1 shrink-0">
          <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold border transition-all ${
            step.status === 'done' ? 'bg-primary/10 border-primary/20 text-primary' :
            step.status === 'active' ? 'bg-warning/10 border-warning/20 text-warning animate-pulse' :
            'bg-secondary/30 border-border text-muted-foreground'
          }`}>
            {step.status === 'done' && <CheckCircle2 size={11} />}
            {step.label}
          </div>
          {i < steps.length - 1 && <span className="text-muted-foreground/40 text-[10px]">→</span>}
        </div>
      ))}
    </div>
  );
}

// ─── Pre-Start Safety Checklist ───
export interface ChecklistItem {
  label: string;
  pass: boolean;
  value: string;
  icon: any;
  skipped?: boolean;
}

export function buildChecklist(unit: GensetUnit, currentMode: string): ChecklistItem[] {
  const engineOff = unit.engineState === 'Stopped';
  return [
    { label: 'Coolant temp < 95°C', pass: unit.coolantTemp < 95, value: `${unit.coolantTemp}°C`, icon: Thermometer },
    { label: 'Oil pressure > 200 kPa', pass: unit.oilPressure * 100 > 200 || engineOff, value: engineOff ? 'Skipped (engine off)' : `${(unit.oilPressure * 100).toFixed(0)} kPa`, icon: Droplets, skipped: engineOff },
    { label: 'Battery > 24V', pass: unit.batteryVoltage > 24, value: `${unit.batteryVoltage}V`, icon: Zap },
    { label: 'Fuel > 15%', pass: unit.fuelPct > 15, value: `${unit.fuelPct}%`, icon: Fuel },
    { label: 'No shutdown alarms', pass: !unit.activeAlarms.some(a => a.severity === 'Critical'), value: `${unit.activeAlarms.filter(a => a.severity === 'Critical').length} critical`, icon: AlertTriangle },
    { label: 'Modbus comms < 30s', pass: true, value: 'last: 1s ago', icon: Radio },
    { label: 'Mode allows command', pass: currentMode !== 'STOP', value: currentMode, icon: Shield },
  ];
}

// ─── Decision Matrix ───
export interface AvailableCommands {
  start: boolean;
  startOnLoad: boolean;
  stop: boolean;
  returnToMains: boolean;
  forceTransfer: boolean;
  faultReset: boolean;
  emergencyStop: boolean;
  stopWarning?: 'blackout' | 'brief_outage' | null;
  startOnLoadWarning?: 'brief_outage' | null;
  autoStartInfo?: boolean;
}

export function getAvailableCommands(
  mainsStatus: MainsStatus,
  engineStatus: EngineStatus,
  loadSource: LoadSource,
  mode: string,
  hasFault: boolean,
): AvailableCommands {
  if (hasFault) {
    return { start: false, startOnLoad: false, stop: false, returnToMains: false, forceTransfer: false, faultReset: true, emergencyStop: false };
  }
  if (engineStatus === 'COOLING') {
    return { start: false, startOnLoad: false, stop: false, returnToMains: false, forceTransfer: false, faultReset: false, emergencyStop: true };
  }

  const mainsOk = mainsStatus === 'OK' || mainsStatus === 'STABLE';
  const mainsFailed = mainsStatus === 'FAILED';
  const engineOff = engineStatus === 'STOPPED';
  const engineOn = engineStatus === 'RUNNING';
  const onGenLoad = loadSource === 'GENSET';

  if (mainsOk && engineOff) {
    return { start: true, startOnLoad: true, stop: false, returnToMains: false, forceTransfer: false, faultReset: false, emergencyStop: false, startOnLoadWarning: 'brief_outage' };
  }
  if (mainsOk && engineOn && !onGenLoad) {
    return { start: false, startOnLoad: false, stop: true, returnToMains: false, forceTransfer: true, faultReset: false, emergencyStop: true };
  }
  if (mainsOk && engineOn && onGenLoad) {
    return { start: false, startOnLoad: false, stop: true, returnToMains: true, forceTransfer: false, faultReset: false, emergencyStop: true, stopWarning: 'brief_outage' };
  }
  if (mainsFailed && engineOff && mode === 'AUTO') {
    return { start: false, startOnLoad: false, stop: false, returnToMains: false, forceTransfer: false, faultReset: false, emergencyStop: false, autoStartInfo: true };
  }
  if (mainsFailed && engineOff) {
    return { start: false, startOnLoad: true, stop: false, returnToMains: false, forceTransfer: false, faultReset: false, emergencyStop: false };
  }
  if (mainsFailed && engineOn && onGenLoad) {
    return { start: false, startOnLoad: false, stop: true, returnToMains: false, forceTransfer: false, faultReset: false, emergencyStop: true, stopWarning: 'blackout' };
  }
  if (mainsStatus === 'RETURNING') {
    return { start: false, startOnLoad: false, stop: false, returnToMains: mode === 'MANUAL', forceTransfer: false, faultReset: false, emergencyStop: true };
  }

  return { start: true, startOnLoad: true, stop: true, returnToMains: false, forceTransfer: false, faultReset: true, emergencyStop: true };
}
