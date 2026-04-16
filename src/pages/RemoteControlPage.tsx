import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import { gensets, type GensetUnit } from '@/data/gensets';
import { getProfileForBrand, getProfileBadgeColor, type ControllerProfile } from '@/data/controllerProfiles';
import { useSimulatedGensets } from '@/hooks/useSimulatedGensets';
import { toast } from 'sonner';
import {
  Power, StopCircle, RotateCcw, Shield, AlertTriangle, CheckCircle2, XCircle,
  Loader2, Lock, X, Thermometer, Droplets, Fuel, Activity, Radio, Gauge,
  Zap, MapPin, Cpu, ChevronDown, ChevronUp, Volume2, Lightbulb, ArrowLeftRight,
  Clock, Eye
} from 'lucide-react';

// === Types ===
type CommandType = 'START' | 'STOP' | 'RESET';
type ModeType = 'STOP' | 'MANUAL' | 'AUTO' | 'TEST';
type FlowStep = 'idle' | 'pin' | 'checklist' | 'stop-confirm' | 'countdown' | 'sending' | 'confirming';

interface AuditEntry {
  id: string;
  timestamp: string;
  command: string;
  user: string;
  pinVerified: boolean;
  checklistSnapshot: Record<string, boolean>;
  status: 'success' | 'failed' | 'cancelled' | 'timeout' | 'pending';
  breakerBefore: { mcb: boolean; gcb: boolean };
  breakerAfter: { mcb: boolean; gcb: boolean };
  errorMessage?: string;
}

// === Transfer Sequence SVG ===
function TransferDiagram({ mcbClosed, gcbClosed, mainsOn, genRunning }: {
  mcbClosed: boolean; gcbClosed: boolean; mainsOn: boolean; genRunning: boolean;
}) {
  const bothClosed = mcbClosed && gcbClosed;
  const mainsFlow = mcbClosed && mainsOn;
  const genFlow = gcbClosed && genRunning;

  return (
    <div className="relative">
      {bothClosed && (
        <div className="absolute -top-8 left-0 right-0 text-center">
          <span className="px-3 py-1 rounded-lg bg-destructive text-destructive-foreground text-[11px] font-bold animate-pulse">
            ⚠ INTERLOCK FAILURE — Both breakers closed
          </span>
        </div>
      )}
      <svg viewBox="0 0 500 80" className="w-full h-16">
        {/* Utility */}
        <rect x="10" y="25" width="80" height="30" rx="6" fill={mainsOn ? 'hsl(var(--info)/0.2)' : 'hsl(var(--muted)/0.3)'} stroke={mainsOn ? 'hsl(var(--info))' : 'hsl(var(--muted-foreground))'} strokeWidth="1.5" />
        <text x="50" y="44" textAnchor="middle" fill={mainsOn ? 'hsl(var(--info))' : 'hsl(var(--muted-foreground))'} fontSize="10" fontWeight="600">UTILITY</text>

        {/* MCB */}
        <line x1="90" y1="40" x2="160" y2="40" stroke={mainsFlow ? 'hsl(var(--info))' : 'hsl(var(--muted-foreground))'} strokeWidth="2" strokeDasharray={mainsFlow ? '0' : '4 4'} />
        <rect x="160" y="25" width="50" height="30" rx="4" fill={mcbClosed ? 'hsl(var(--primary)/0.15)' : 'hsl(var(--muted)/0.2)'} stroke={mcbClosed ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} strokeWidth="1.5" />
        <text x="185" y="44" textAnchor="middle" fill={mcbClosed ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} fontSize="9" fontWeight="600">MCB</text>

        {/* Bus */}
        <line x1="210" y1="40" x2="290" y2="40" stroke="hsl(var(--foreground))" strokeWidth="3" />
        <rect x="230" y="30" width="40" height="20" rx="3" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="1" />
        <text x="250" y="44" textAnchor="middle" fill="hsl(var(--foreground))" fontSize="9" fontWeight="600">BUS</text>

        {/* GCB */}
        <rect x="290" y="25" width="50" height="30" rx="4" fill={gcbClosed ? 'hsl(var(--primary)/0.15)' : 'hsl(var(--muted)/0.2)'} stroke={gcbClosed ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} strokeWidth="1.5" />
        <text x="315" y="44" textAnchor="middle" fill={gcbClosed ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} fontSize="9" fontWeight="600">GCB</text>
        <line x1="340" y1="40" x2="410" y2="40" stroke={genFlow ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} strokeWidth="2" strokeDasharray={genFlow ? '0' : '4 4'} />

        {/* Genset */}
        <rect x="410" y="25" width="80" height="30" rx="6" fill={genRunning ? 'hsl(var(--primary)/0.2)' : 'hsl(var(--muted)/0.3)'} stroke={genRunning ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} strokeWidth="1.5" />
        <text x="450" y="44" textAnchor="middle" fill={genRunning ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} fontSize="10" fontWeight="600">GENSET</text>
      </svg>
    </div>
  );
}

// === Main Component ===
export default function RemoteControlPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const units = useSimulatedGensets(2000);
  const unit = units.find(g => g.id === id) || gensets.find(g => g.id === id) || gensets[0];
  const profile = getProfileForBrand(unit.controller);

  // Flow state
  const [flowStep, setFlowStep] = useState<FlowStep>('idle');
  const [pendingCommand, setPendingCommand] = useState<CommandType | null>(null);
  const [pendingMode, setPendingMode] = useState<ModeType | null>(null);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinAttempts, setPinAttempts] = useState(0);
  const [pinLocked, setPinLocked] = useState(false);
  const [checklistConfirmed, setChecklistConfirmed] = useState(false);
  const [stopTyped, setStopTyped] = useState('');
  const [countdown, setCountdown] = useState(5);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [lastCommandTime, setLastCommandTime] = useState(0);
  const [transferStep, setTransferStep] = useState<string | null>(null);
  const [commsLocked, setCommsLocked] = useState(false);

  const DEMO_PIN = '123456';
  const debounceMs = 5000;

  // Pre-start checklist
  const checklistItems = useMemo(() => [
    { label: 'Coolant temp < 95°C', pass: unit.coolantTemp < 95, value: `${unit.coolantTemp}°C`, icon: Thermometer },
    { label: 'Oil pressure > 200 kPa', pass: unit.oilPressure * 100 > 200 || unit.engineState === 'Stopped', value: `${(unit.oilPressure * 100).toFixed(0)} kPa`, icon: Droplets },
    { label: 'Battery voltage > 24V', pass: unit.batteryVoltage > 24, value: `${unit.batteryVoltage}V`, icon: Zap },
    { label: 'Fuel level > 15%', pass: unit.fuelPct > 15, value: `${unit.fuelPct}%`, icon: Fuel },
    { label: 'No active shutdown alarms', pass: !unit.activeAlarms.some(a => a.severity === 'Critical'), value: `${unit.activeAlarms.filter(a => a.severity === 'Critical').length} critical`, icon: AlertTriangle },
    { label: 'Modbus comms OK (<30s)', pass: true, value: 'last read: 1s ago', icon: Radio },
    { label: 'GCB currently OPEN', pass: !unit.leds.genBreaker, value: unit.leds.genBreaker ? 'CLOSED' : 'OPEN', icon: Power },
  ], [unit]);

  const allChecksPassed = checklistItems.every(c => c.pass);
  const isOnline = true; // simulated
  const canCommand = isOnline && !commsLocked && !pinLocked && (Date.now() - lastCommandTime > debounceMs);

  // Command flow
  const initiateCommand = (cmd: CommandType) => {
    if (!canCommand) {
      if (pinLocked) toast.error('PIN locked for 15 minutes after 3 failed attempts');
      else if (commsLocked) toast.error('Commands locked — comms verification in progress');
      else toast.warning('Please wait 5 seconds between commands');
      return;
    }
    if (cmd === 'START' && !allChecksPassed) {
      const failing = checklistItems.filter(c => !c.pass).map(c => c.label).join(', ');
      toast.error(`Cannot start: ${failing}`);
      return;
    }
    setPendingCommand(cmd);
    setPendingMode(null);
    setPin('');
    setPinError('');
    setChecklistConfirmed(false);
    setStopTyped('');
    setFlowStep('pin');
  };

  const initiateMode = (mode: ModeType) => {
    if (!canCommand) return;
    setPendingMode(mode);
    setPendingCommand(null);
    setPin('');
    setPinError('');
    setFlowStep('pin');
  };

  const handlePinSubmit = () => {
    if (pin !== DEMO_PIN) {
      const attempts = pinAttempts + 1;
      setPinAttempts(attempts);
      if (attempts >= 3) {
        setPinLocked(true);
        setTimeout(() => { setPinLocked(false); setPinAttempts(0); }, 15 * 60 * 1000);
        toast.error('PIN locked for 15 minutes');
        cancelFlow();
        return;
      }
      setPinError(`Invalid PIN. ${3 - attempts} attempts remaining. (Demo: 123456)`);
      logAudit('PIN Attempt', 'failed', 'Invalid PIN');
      return;
    }
    setPinAttempts(0);
    if (pendingMode) {
      startCountdown();
    } else if (pendingCommand === 'START') {
      setFlowStep('checklist');
    } else if (pendingCommand === 'STOP') {
      setFlowStep('stop-confirm');
    } else {
      startCountdown();
    }
  };

  const handleChecklistProceed = () => {
    if (!allChecksPassed || !checklistConfirmed) return;
    startCountdown();
  };

  const handleStopConfirm = () => {
    if (stopTyped !== `STOP ${unit.id}`) return;
    startCountdown();
  };

  const startCountdown = () => {
    setCountdown(5);
    setFlowStep('countdown');
  };

  // Countdown
  useEffect(() => {
    if (flowStep !== 'countdown') return;
    if (countdown <= 0) {
      fireCommand();
      return;
    }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [flowStep, countdown]);

  const fireCommand = useCallback(() => {
    setFlowStep('sending');
    setLastCommandTime(Date.now());
    const label = pendingMode
      ? `Mode → ${pendingMode}`
      : pendingCommand === 'START' ? 'Engine Start'
      : pendingCommand === 'STOP' ? 'Engine Stop'
      : 'Fault Reset';

    setTimeout(() => {
      setFlowStep('confirming');
      // Simulate confirmation polling
      setTimeout(() => {
        logAudit(label, 'success');
        toast.success(`✓ ${label} confirmed`, { description: `${unit.id} — Controller acknowledged` });
        if (pendingCommand === 'START') {
          simulateTransfer();
        }
        setFlowStep('idle');
        setPendingCommand(null);
        setPendingMode(null);
      }, 3000);
    }, 2000);
  }, [pendingCommand, pendingMode, unit.id]);

  const simulateTransfer = () => {
    const steps = ['Engine cranking…', 'Engine stabilising…', 'Gen voltage in window ✓', 'MCB opening…', 'Transfer delay 1.5s…', 'GCB closing…', '✓ Load transferred to genset'];
    steps.forEach((step, i) => {
      setTimeout(() => setTransferStep(step), i * 2000);
    });
    setTimeout(() => setTransferStep(null), steps.length * 2000 + 2000);
  };

  const cancelFlow = () => {
    if (pendingCommand || pendingMode) {
      logAudit(pendingCommand || `Mode → ${pendingMode}`, 'cancelled');
    }
    setFlowStep('idle');
    setPendingCommand(null);
    setPendingMode(null);
    setPin('');
    setPinError('');
    setChecklistConfirmed(false);
    setStopTyped('');
  };

  const logAudit = (command: string, status: AuditEntry['status'], errorMessage?: string) => {
    setAuditLog(prev => [{
      id: crypto.randomUUID(),
      timestamp: new Date().toLocaleString('en-GB', { hour12: false }),
      command,
      user: 'Ahmed Khan',
      pinVerified: status !== 'failed',
      checklistSnapshot: Object.fromEntries(checklistItems.map(c => [c.label, c.pass])),
      status,
      breakerBefore: { mcb: unit.leds.mainsBreaker, gcb: unit.leds.genBreaker },
      breakerAfter: { mcb: unit.leds.mainsBreaker, gcb: unit.leds.genBreaker },
      errorMessage,
    }, ...prev]);
  };

  const currentMode: ModeType = unit.leds.auto ? 'AUTO' : unit.leds.manual ? 'MANUAL' : unit.leds.test ? 'TEST' : 'STOP';
  const brandBadge = profile ? getProfileBadgeColor(profile.brand) : '';

  const modeDescriptions: Record<ModeType, string> = {
    STOP: 'Engine will not auto-start on mains fail',
    MANUAL: 'Engine controlled by local panel only — platform cannot send start/stop',
    AUTO: 'Engine auto-starts on mains fail (AMF active) — recommended',
    TEST: 'Engine runs on schedule, does not transfer load',
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Dashboard" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>

          {/* ═══ SECTION 1: Live Status Header ═══ */}
          <div className="bg-card border border-border rounded-xl p-5 sticky top-0 z-20 backdrop-blur-sm bg-card/95">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-xl font-bold text-foreground">{unit.id}</h1>
                  <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground"><MapPin size={12} /> {unit.site}</span>
                  {profile && (
                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${brandBadge}`}>
                      {profile.brand} · {profile.model}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                  {/* Current mode */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Mode</span>
                    <span className={`px-2.5 py-1 rounded-lg text-[12px] font-bold ${
                      currentMode === 'AUTO' ? 'bg-primary/15 text-primary' :
                      currentMode === 'MANUAL' ? 'bg-warning/15 text-warning' :
                      currentMode === 'TEST' ? 'bg-info/15 text-info' :
                      'bg-muted text-muted-foreground'
                    }`}>{currentMode}</span>
                  </div>
                  {/* Engine status */}
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      unit.engineState === 'Running' ? 'bg-primary animate-pulse-dot' :
                      unit.engineState === 'Cranking' ? 'bg-warning animate-pulse-dot' :
                      unit.engineState === 'Stopped' ? 'bg-muted-foreground' :
                      'bg-destructive animate-pulse-dot'
                    }`} />
                    <span className="text-[12px] font-medium text-foreground">{unit.engineState}</span>
                  </div>
                  {/* Live readings */}
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="text-muted-foreground">RPM: <strong className="text-foreground">{unit.rpm}</strong></span>
                    <span className="text-muted-foreground">V: <strong className="text-foreground">{unit.voltage}V</strong></span>
                    <span className="text-muted-foreground">Hz: <strong className="text-foreground">{unit.frequency}</strong></span>
                  </div>
                </div>
              </div>

              {/* Right: Breakers + Mains */}
              <div className="flex items-center gap-4">
                <div className="flex gap-3">
                  <div className="text-center">
                    <div className={`w-14 h-8 rounded-lg border-2 flex items-center justify-center text-[10px] font-bold ${
                      unit.leds.mainsBreaker ? 'border-primary bg-primary/10 text-primary' : 'border-muted-foreground/30 bg-muted/20 text-muted-foreground'
                    }`}>MCB</div>
                    <span className="text-[9px] text-muted-foreground mt-0.5 block">Mains: {unit.leds.mainsBreaker ? 'CLOSED' : 'OPEN'}</span>
                  </div>
                  <div className="text-center">
                    <div className={`w-14 h-8 rounded-lg border-2 flex items-center justify-center text-[10px] font-bold ${
                      unit.leds.genBreaker ? 'border-primary bg-primary/10 text-primary' : 'border-muted-foreground/30 bg-muted/20 text-muted-foreground'
                    }`}>GCB</div>
                    <span className="text-[9px] text-muted-foreground mt-0.5 block">Gen: {unit.leds.genBreaker ? 'CLOSED' : 'OPEN'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${unit.mains.available ? 'bg-primary' : 'bg-destructive'}`} />
                  <span className="text-[11px] text-muted-foreground">Utility: {unit.mains.available ? 'ON' : 'OFF'}</span>
                </div>
                {auditLog.length > 0 && (
                  <div className="text-[10px] text-muted-foreground">
                    Last: {auditLog[0].command} {auditLog[0].status === 'success' ? '✓' : '✗'} by {auditLog[0].user}
                  </div>
                )}
              </div>
            </div>

            {/* Transfer Diagram */}
            <div className="mt-3">
              <TransferDiagram
                mcbClosed={unit.leds.mainsBreaker}
                gcbClosed={unit.leds.genBreaker}
                mainsOn={unit.mains.available}
                genRunning={unit.engineState === 'Running'}
              />
            </div>

            {/* Transfer step indicator */}
            {transferStep && (
              <div className="mt-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/20 text-[12px] text-primary font-medium flex items-center gap-2">
                <Loader2 size={14} className={transferStep.startsWith('✓') ? '' : 'animate-spin'} />
                {transferStep}
              </div>
            )}

            {/* Offline banner */}
            {!isOnline && (
              <div className="mt-3 px-3 py-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-[12px] text-destructive font-medium flex items-center gap-2">
                <AlertTriangle size={14} />
                Controller offline (last seen 2m ago). Commands disabled until comms restore.
              </div>
            )}
          </div>

          {/* ═══ SECTION 2: Pre-Start Safety Panel ═══ */}
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Shield size={16} className="text-primary" />
              <span className="text-[14px] font-semibold text-foreground">Pre-Start Safety Checklist</span>
              <span className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold ${allChecksPassed ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
                {allChecksPassed ? 'ALL PASS' : `${checklistItems.filter(c => !c.pass).length} FAIL`}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {checklistItems.map((item, i) => (
                <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                  item.pass ? 'border-primary/15 bg-primary/5' : 'border-destructive/20 bg-destructive/5'
                }`}>
                  <item.icon size={16} style={{ color: item.pass ? 'hsl(var(--primary))' : 'hsl(var(--destructive))' }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] text-foreground truncate">{item.label}</div>
                    <div className="text-[10px] text-muted-foreground">{item.value}</div>
                  </div>
                  {item.pass ? <CheckCircle2 size={16} className="text-primary shrink-0" /> : <XCircle size={16} className="text-destructive shrink-0" />}
                </div>
              ))}
            </div>
          </div>

          {/* ═══ SECTION 3: Command Buttons ═══ */}
          <div className="bg-card border border-border rounded-xl p-5 space-y-5">
            <div className="flex items-center gap-2">
              <Power size={16} className="text-primary" />
              <span className="text-[14px] font-semibold text-foreground">Remote Commands</span>
              <span className="text-[10px] text-muted-foreground ml-auto">PIN-protected · Safety-checked · Audit-logged</span>
            </div>

            {/* Three large buttons */}
            <div className="grid grid-cols-3 gap-4">
              {([
                { cmd: 'START' as CommandType, label: 'START', sub: 'Engine run', icon: Power, color: 'bg-green-600 hover:bg-green-700 shadow-green-900/30', disabled: !allChecksPassed },
                { cmd: 'STOP' as CommandType, label: 'STOP', sub: 'Cool + halt', icon: StopCircle, color: 'bg-red-600 hover:bg-red-700 shadow-red-900/30', disabled: false },
                { cmd: 'RESET' as CommandType, label: 'RESET', sub: 'Clear fault', icon: RotateCcw, color: 'bg-amber-600 hover:bg-amber-700 shadow-amber-900/30', disabled: false },
              ]).map(btn => (
                <button
                  key={btn.cmd}
                  onClick={() => initiateCommand(btn.cmd)}
                  disabled={btn.disabled || !canCommand || flowStep !== 'idle'}
                  className={`flex flex-col items-center justify-center gap-3 rounded-xl text-white font-bold transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed min-h-[160px] ${btn.color}`}
                >
                  {flowStep === 'sending' && pendingCommand === btn.cmd ? (
                    <Loader2 size={36} className="animate-spin" />
                  ) : flowStep === 'confirming' && pendingCommand === btn.cmd ? (
                    <Eye size={36} className="animate-pulse" />
                  ) : (
                    <btn.icon size={36} />
                  )}
                  <span className="text-[18px] tracking-wider">{btn.label}</span>
                  <span className="text-[11px] opacity-70 font-normal">{btn.sub}</span>
                </button>
              ))}
            </div>

            {/* Start disabled tooltip */}
            {!allChecksPassed && (
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-destructive/5 border border-destructive/15">
                <AlertTriangle size={14} className="text-destructive mt-0.5 shrink-0" />
                <span className="text-[11px] text-muted-foreground">
                  <strong className="text-destructive">START disabled:</strong>{' '}
                  {checklistItems.filter(c => !c.pass).map(c => c.label).join(', ')}
                </span>
              </div>
            )}

            {/* Mode selector */}
            <div>
              <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-2">Controller Mode</div>
              <div className="flex gap-2">
                {(['STOP', 'MANUAL', 'AUTO', 'TEST'] as ModeType[]).map(mode => (
                  <button
                    key={mode}
                    onClick={() => initiateMode(mode)}
                    disabled={currentMode === mode || !canCommand || flowStep !== 'idle'}
                    className={`flex-1 px-4 py-3 rounded-xl text-[13px] font-bold transition-all border ${
                      currentMode === mode
                        ? mode === 'AUTO' ? 'bg-primary/15 border-primary/30 text-primary'
                        : mode === 'MANUAL' ? 'bg-warning/15 border-warning/30 text-warning'
                        : mode === 'TEST' ? 'bg-info/15 border-info/30 text-info'
                        : 'bg-muted border-border text-muted-foreground'
                        : 'bg-secondary/30 border-border text-foreground hover:bg-secondary/50 disabled:opacity-30'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Advanced controls */}
            <div>
              <button onClick={() => setAdvancedOpen(!advancedOpen)}
                className="flex items-center gap-2 text-[12px] text-muted-foreground hover:text-foreground transition-colors">
                {advancedOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                Advanced Controls
              </button>
              {advancedOpen && (
                <div className="mt-3 flex gap-3">
                  <button onClick={() => { initiateCommand('RESET'); toast.info('Horn silence queued'); }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary/30 border border-border text-[12px] text-foreground hover:bg-secondary/50 transition-colors">
                    <Volume2 size={14} /> Horn Silence
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary/30 border border-border text-[12px] text-foreground hover:bg-secondary/50 transition-colors">
                    <Lightbulb size={14} /> Lamp Test
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary/30 border border-border text-[12px] text-foreground hover:bg-secondary/50 transition-colors">
                    <ArrowLeftRight size={14} /> Transfer Test
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Audit Log */}
          {auditLog.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Clock size={14} className="text-primary" />
                <span className="text-[14px] font-semibold text-foreground">Audit Log</span>
                <span className="text-[10px] text-muted-foreground ml-auto">Immutable · {auditLog.length} entries</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-2 text-muted-foreground font-medium">Timestamp</th>
                      <th className="text-left py-2 px-2 text-muted-foreground font-medium">Command</th>
                      <th className="text-left py-2 px-2 text-muted-foreground font-medium">User</th>
                      <th className="text-center py-2 px-2 text-muted-foreground font-medium">PIN</th>
                      <th className="text-center py-2 px-2 text-muted-foreground font-medium">Status</th>
                      <th className="text-left py-2 px-2 text-muted-foreground font-medium">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLog.map(entry => (
                      <tr key={entry.id} className="border-b border-border/30">
                        <td className="py-2 px-2 text-muted-foreground font-mono">{entry.timestamp}</td>
                        <td className="py-2 px-2 font-medium text-foreground">{entry.command}</td>
                        <td className="py-2 px-2 text-foreground">{entry.user}</td>
                        <td className="py-2 px-2 text-center">{entry.pinVerified ? <CheckCircle2 size={13} className="inline text-primary" /> : <XCircle size={13} className="inline text-destructive" />}</td>
                        <td className="py-2 px-2 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            entry.status === 'success' ? 'bg-primary/10 text-primary' :
                            entry.status === 'failed' ? 'bg-destructive/10 text-destructive' :
                            entry.status === 'cancelled' ? 'bg-muted text-muted-foreground' :
                            'bg-warning/10 text-warning'
                          }`}>{entry.status.toUpperCase()}</span>
                        </td>
                        <td className="py-2 px-2 text-muted-foreground">{entry.errorMessage || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Safety Notice */}
          <div className="flex items-start gap-3 p-3 rounded-xl bg-destructive/5 border border-destructive/15">
            <AlertTriangle size={16} className="text-destructive mt-0.5 shrink-0" />
            <div>
              <div className="text-[12px] font-semibold text-destructive">Remote Control Safety Notice</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                All commands require 6-digit PIN · Pre-start checklist must pass · 5-second countdown · Full audit trail.
                Commands are dispatched via Modbus through Teltonika FMB/FMC gateway. Profile: {profile?.brand} {profile?.model}.
              </div>
            </div>
          </div>
        </div>

        {/* ═══ MODALS ═══ */}

        {/* PIN Modal */}
        {flowStep === 'pin' && (
          <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-4" onClick={cancelFlow}>
            <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-[400px] shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Lock size={18} className="text-primary" />
                  <span className="text-[16px] font-semibold text-foreground">PIN Authentication</span>
                </div>
                <button onClick={cancelFlow} className="p-1.5 rounded-lg hover:bg-secondary/50"><X size={16} className="text-muted-foreground" /></button>
              </div>
              <div className="text-[12px] text-muted-foreground mb-1">
                Enter your 6-digit PIN to {pendingCommand ? `${pendingCommand.toLowerCase()} ${unit.id}` : `change mode to ${pendingMode}`}
              </div>
              <div className="text-[10px] text-muted-foreground mb-4">
                {pendingMode && <span className="text-warning">{modeDescriptions[pendingMode]}</span>}
              </div>
              <input
                type="password"
                value={pin}
                onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setPinError(''); }}
                onKeyDown={e => e.key === 'Enter' && pin.length === 6 && handlePinSubmit()}
                placeholder="● ● ● ● ● ●"
                className="w-full px-4 py-4 rounded-xl bg-secondary/30 border border-border text-[20px] text-foreground text-center tracking-[0.6em] font-mono focus:outline-none focus:ring-2 focus:ring-primary/50 mb-2"
                autoFocus
                inputMode="numeric"
              />
              {pinError && <div className="text-[11px] text-destructive mb-2">{pinError}</div>}
              <div className="flex gap-3 mt-3">
                <button onClick={cancelFlow} className="flex-1 py-3 rounded-xl bg-secondary text-foreground font-semibold text-[13px] border border-border hover:bg-secondary/80">
                  Cancel
                </button>
                <button onClick={handlePinSubmit} disabled={pin.length < 6}
                  className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-[13px] hover:bg-primary/90 disabled:opacity-40 transition-colors">
                  Verify
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Checklist Confirm Modal */}
        {flowStep === 'checklist' && (
          <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-4" onClick={cancelFlow}>
            <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-[480px] shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Shield size={18} className="text-primary" />
                  <span className="text-[16px] font-semibold text-foreground">Confirm Safety Checks</span>
                </div>
                <button onClick={cancelFlow} className="p-1.5 rounded-lg hover:bg-secondary/50"><X size={16} className="text-muted-foreground" /></button>
              </div>
              <div className="space-y-2 mb-4 max-h-[300px] overflow-y-auto">
                {checklistItems.map((item, i) => (
                  <div key={i} className={`flex items-center gap-3 p-2.5 rounded-lg border ${item.pass ? 'border-primary/15 bg-primary/5' : 'border-destructive/20 bg-destructive/5'}`}>
                    <item.icon size={14} style={{ color: item.pass ? 'hsl(var(--primary))' : 'hsl(var(--destructive))' }} />
                    <div className="flex-1 min-w-0">
                      <span className="text-[11px] text-foreground">{item.label}</span>
                      <span className="text-[10px] text-muted-foreground ml-2">[{item.value}]</span>
                    </div>
                    {item.pass ? <CheckCircle2 size={14} className="text-primary" /> : <XCircle size={14} className="text-destructive" />}
                  </div>
                ))}
              </div>
              <label className="flex items-center gap-2 mb-4 cursor-pointer">
                <input type="checkbox" checked={checklistConfirmed} onChange={e => setChecklistConfirmed(e.target.checked)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
                <span className="text-[12px] text-foreground font-medium">I confirm all safety checks are satisfactory</span>
              </label>
              <button onClick={handleChecklistProceed} disabled={!allChecksPassed || !checklistConfirmed}
                className="w-full py-3 rounded-xl bg-green-600 text-white font-semibold text-[13px] hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                {allChecksPassed && checklistConfirmed ? 'Proceed to Start' : 'Checks must pass and be confirmed'}
              </button>
            </div>
          </div>
        )}

        {/* Stop Confirmation Modal */}
        {flowStep === 'stop-confirm' && (
          <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-4" onClick={cancelFlow}>
            <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-[480px] shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <StopCircle size={18} className="text-destructive" />
                  <span className="text-[16px] font-semibold text-foreground">Confirm Engine Stop</span>
                </div>
                <button onClick={cancelFlow} className="p-1.5 rounded-lg hover:bg-secondary/50"><X size={16} className="text-muted-foreground" /></button>
              </div>

              <div className="text-[12px] text-foreground mb-3">
                <strong>{unit.id}</strong> is currently supplying <strong>{unit.powerKW} kW</strong>. Stopping will:
              </div>
              <ol className="text-[11px] text-muted-foreground space-y-1 mb-3 list-decimal pl-5">
                <li>GCB open — disconnect generator from bus</li>
                <li>Cool-down run ~5 min unloaded</li>
                <li>Engine stop</li>
                <li>MCB close when utility stable (if AUTO mode)</li>
              </ol>

              {!unit.mains.available && (
                <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <div className="flex items-center gap-2 text-destructive font-bold text-[13px]">
                    <AlertTriangle size={16} /> MAINS IS CURRENTLY DOWN
                  </div>
                  <div className="text-[11px] text-destructive/80 mt-1">
                    Stopping genset will cause <strong>BLACKOUT</strong> at {unit.site}.
                  </div>
                </div>
              )}

              <div className="mb-4">
                <label className="text-[11px] text-muted-foreground mb-1 block">Type "<strong className="text-foreground">STOP {unit.id}</strong>" to confirm:</label>
                <input
                  value={stopTyped}
                  onChange={e => setStopTyped(e.target.value)}
                  placeholder={`STOP ${unit.id}`}
                  className="w-full px-3 py-2.5 rounded-lg bg-secondary/30 border border-border text-[13px] text-foreground font-mono focus:outline-none focus:ring-2 focus:ring-destructive/50"
                  autoFocus
                />
              </div>

              <button onClick={handleStopConfirm} disabled={stopTyped !== `STOP ${unit.id}`}
                className="w-full py-3 rounded-xl bg-red-600 text-white font-semibold text-[13px] hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                Confirm Stop
              </button>
            </div>
          </div>
        )}

        {/* Countdown Modal */}
        {flowStep === 'countdown' && (
          <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-2xl p-8 w-full max-w-[380px] shadow-2xl text-center">
              <div className="text-[16px] font-semibold text-foreground mb-1">
                {pendingMode ? `Switching to ${pendingMode}` : `Executing ${pendingCommand}`}
              </div>
              <div className="text-[12px] text-muted-foreground mb-6">{unit.id}</div>
              <div className="relative w-28 h-28 mx-auto mb-6">
                <svg className="w-28 h-28" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--border))" strokeWidth="5" />
                  <circle cx="50" cy="50" r="42" fill="none"
                    stroke={pendingCommand === 'STOP' ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'}
                    strokeWidth="5"
                    strokeDasharray={2 * Math.PI * 42}
                    strokeDashoffset={2 * Math.PI * 42 * (1 - countdown / 5)}
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                    style={{ transition: 'stroke-dashoffset 1s linear' }} />
                  <text x="50" y="56" textAnchor="middle"
                    fill={pendingCommand === 'STOP' ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'}
                    fontSize="32" fontWeight="700">{countdown}</text>
                </svg>
              </div>
              <button onClick={cancelFlow}
                className="px-8 py-3 rounded-xl bg-destructive text-destructive-foreground text-[13px] font-bold hover:bg-destructive/90 transition-colors min-w-[120px]">
                CANCEL
              </button>
            </div>
          </div>
        )}

        {/* Sending/Confirming overlay */}
        {(flowStep === 'sending' || flowStep === 'confirming') && (
          <div className="fixed inset-0 z-[9998] bg-black/50 flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-[340px] shadow-2xl text-center">
              <Loader2 size={32} className="animate-spin text-primary mx-auto mb-3" />
              <div className="text-[14px] font-semibold text-foreground mb-1">
                {flowStep === 'sending' ? 'Sending command to controller…' : 'Confirming controller response…'}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {flowStep === 'confirming' && 'Polling status register every 1s'}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
