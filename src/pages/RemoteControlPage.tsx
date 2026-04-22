import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import { gensets, type GensetUnit } from '@/data/gensets';
import { getProfileForBrand, getProfileBadgeColor, type LogicalCommand, type MainsStatus, type EngineStatus, type BreakerState, type LoadSource } from '@/data/controllerProfiles';
import {
  MainsStatusBadge, LoadSourcePill, BreakerDiagram, TransferStepper,
  buildChecklist, getAvailableCommands, type TransferStep, type ChecklistItem,
} from '@/components/dashboard/RemoteControlPanel';
import { useGensets } from '@/contexts/GensetContext';
import { toast } from 'sonner';
import {
  Power, StopCircle, RotateCcw, Shield, AlertTriangle, CheckCircle2, XCircle,
  Loader2, Lock, X, Gauge, Zap, MapPin, Cpu, ChevronDown, ChevronUp,
  Volume2, Lightbulb, ArrowLeftRight, Clock, Eye, ArrowRight, OctagonX, Info
} from 'lucide-react';

type ModeType = 'STOP' | 'MANUAL' | 'AUTO' | 'TEST';
type FlowStep = 'idle' | 'pin' | 'checklist' | 'stop-confirm' | 'countdown' | 'sending' | 'confirming';

interface AuditEntry {
  id: string;
  timestamp: string;
  command: string;
  user: string;
  pinVerified: boolean;
  status: 'success' | 'failed' | 'cancelled' | 'timeout' | 'pending';
  breakerBefore: { mcb: string; gcb: string };
  breakerAfter: { mcb: string; gcb: string };
  errorMessage?: string;
}

export default function RemoteControlPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { gensets: units, updateGensetStatus } = useGensets();
  const unit = units.find(g => g.id === id) || gensets.find(g => g.id === id) || gensets[0];
  const profile = getProfileForBrand(unit.controller);

  // Derived state
  const currentMode: ModeType = unit.leds.auto ? 'AUTO' : unit.leds.manual ? 'MANUAL' : unit.leds.test ? 'TEST' : 'STOP';
  const mainsStatus: MainsStatus = unit.mains.available ? 'OK' : 'FAILED';
  const engineStatus: EngineStatus = unit.engineState === 'Running' ? 'RUNNING' : unit.engineState === 'Cranking' ? 'RUNNING' : unit.engineState === 'Cooling' ? 'COOLING' : 'STOPPED';
  const mcbState: BreakerState = unit.leds.mainsBreaker ? 'CLOSED' : 'OPEN';
  const gcbState: BreakerState = unit.leds.genBreaker ? 'CLOSED' : 'OPEN';
  const mainsOk = mainsStatus === 'OK' as MainsStatus || mainsStatus === 'STABLE' as MainsStatus;
  const loadSource: LoadSource = gcbState === 'CLOSED' && engineStatus === 'RUNNING' ? 'GENSET' : mcbState === 'CLOSED' && mainsOk ? 'MAINS' : 'NONE';
  const hasFault = unit.activeAlarms.some(a => a.severity === 'Critical');

  const available = useMemo(() => getAvailableCommands(mainsStatus, engineStatus, loadSource, currentMode, hasFault), [mainsStatus, engineStatus, loadSource, currentMode, hasFault]);
  const checklist = useMemo(() => buildChecklist(unit, currentMode), [unit, currentMode]);
  const allChecksPassed = checklist.every(c => c.pass);

  // Flow state
  const [flowStep, setFlowStep] = useState<FlowStep>('idle');
  const [pendingCommand, setPendingCommand] = useState<LogicalCommand | null>(null);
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
  const [transferSteps, setTransferSteps] = useState<TransferStep[]>([]);
  const [commsLocked, setCommsLocked] = useState(false);

  const DEMO_PIN = '123456';
  const canCommand = !commsLocked && !pinLocked && (Date.now() - lastCommandTime > 5000);

  const brandBadge = profile ? getProfileBadgeColor(profile.brand) : '';

  const modeDescriptions: Record<ModeType, string> = {
    STOP: 'Engine will not auto-start on mains fail',
    MANUAL: 'Engine controlled by local panel only — platform cannot send start/stop',
    AUTO: 'Engine auto-starts on mains fail (AMF active) — recommended',
    TEST: 'Engine runs on schedule, does not transfer load',
  };

  // ─── Command Initiation ───
  const initiateCommand = (cmd: LogicalCommand) => {
    if (!canCommand) {
      if (pinLocked) toast.error('PIN locked for 15 minutes');
      else if (commsLocked) toast.error('Commands locked — comms verification in progress');
      else toast.warning('Wait 5 seconds between commands');
      return;
    }
    if ((cmd === 'START' || cmd === 'START_ON_LOAD') && !allChecksPassed) {
      toast.error(`Cannot start: ${checklist.filter(c => !c.pass).map(c => c.label).join(', ')}`);
      return;
    }
    setPendingCommand(cmd);
    setPendingMode(null);
    setPin(''); setPinError(''); setChecklistConfirmed(false); setStopTyped('');
    setFlowStep('pin');
  };

  const initiateMode = (mode: ModeType) => {
    if (!canCommand) return;
    setPendingMode(mode);
    setPendingCommand(null);
    setPin(''); setPinError('');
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
    if (pendingMode) { startCountdown(); return; }
    if (pendingCommand === 'START' || pendingCommand === 'START_ON_LOAD') { setFlowStep('checklist'); return; }
    if (pendingCommand === 'STOP' && available.stopWarning === 'blackout') { setFlowStep('stop-confirm'); return; }
    if (pendingCommand === 'STOP') { setFlowStep('stop-confirm'); return; }
    startCountdown();
  };

  const startCountdown = () => { setCountdown(5); setFlowStep('countdown'); };

  useEffect(() => {
    if (flowStep !== 'countdown') return;
    if (countdown <= 0) { fireCommand(); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [flowStep, countdown]);

  const fireCommand = useCallback(() => {
    // State machine: pending → acknowledged → executed
    setFlowStep('sending'); // = "pending: dispatched to gateway"
    setLastCommandTime(Date.now());
    const label = pendingMode ? `Mode → ${pendingMode}` : pendingCommand || '';

    toast.info(`⏳ ${label} pending`, { description: `${unit.id} — awaiting gateway acknowledgement` });

    // Step 1: gateway acknowledges receipt (~2s)
    setTimeout(() => {
      setFlowStep('confirming'); // = "acknowledged: controller is executing"
      toast.message(`◷ ${label} acknowledged`, { description: `${unit.id} — controller executing command` });

      if (pendingCommand === 'START_ON_LOAD') simulateStartOnLoad();
      else if (pendingCommand === 'RETURN_TO_MAINS') simulateReturnToMains();
      else if (pendingCommand === 'START') simulateStart();

      // Step 2: controller writes back execution result
      setTimeout(() => {
        if (pendingCommand === 'START' || pendingCommand === 'START_ON_LOAD') {
          updateGensetStatus(unit.id, 'Running');
        } else if (pendingCommand === 'STOP' || pendingCommand === 'EMERGENCY_STOP') {
          updateGensetStatus(unit.id, 'Standby');
        }

        logAudit(label, 'success');
        toast.success(`✓ ${label} executed`, { description: `${unit.id} — controller confirmed completion` });
        setFlowStep('idle');
        setPendingCommand(null);
        setPendingMode(null);
      }, pendingCommand === 'START_ON_LOAD' ? 14000 : pendingCommand === 'RETURN_TO_MAINS' ? 12000 : 4000);
    }, 2000);
  }, [pendingCommand, pendingMode, unit.id, updateGensetStatus]);

  const simulateStartOnLoad = () => {
    const steps = ['Cranking', 'Voltage stable', 'Gen available', 'MCB opening', 'Dead-band', 'GCB closing', 'Load on genset'];
    steps.forEach((s, i) => {
      setTimeout(() => {
        setTransferSteps(steps.map((label, j) => ({
          label, status: j < i ? 'done' : j === i ? 'active' : 'pending',
        })));
      }, i * 2000);
    });
    setTimeout(() => setTransferSteps([]), steps.length * 2000 + 1000);
  };

  const simulateReturnToMains = () => {
    const steps = ['Mains stable', 'GCB opening', 'Dead-band', 'MCB closing', 'Cool-down', 'Engine stop'];
    steps.forEach((s, i) => {
      setTimeout(() => {
        setTransferSteps(steps.map((label, j) => ({
          label, status: j < i ? 'done' : j === i ? 'active' : 'pending',
        })));
      }, i * 2000);
    });
    setTimeout(() => setTransferSteps([]), steps.length * 2000 + 1000);
  };

  const simulateStart = () => {
    const steps = ['Cranking', 'RPM rising', 'Engine running'];
    steps.forEach((s, i) => {
      setTimeout(() => {
        setTransferSteps(steps.map((label, j) => ({
          label, status: j < i ? 'done' : j === i ? 'active' : 'pending',
        })));
      }, i * 1200);
    });
    setTimeout(() => setTransferSteps([]), steps.length * 1200 + 1000);
  };

  const cancelFlow = () => {
    if (pendingCommand || pendingMode) logAudit(pendingCommand || `Mode → ${pendingMode}`, 'cancelled');
    setFlowStep('idle');
    setPendingCommand(null); setPendingMode(null);
    setPin(''); setPinError(''); setChecklistConfirmed(false); setStopTyped('');
  };

  const logAudit = (command: string, status: AuditEntry['status'], errorMessage?: string) => {
    setAuditLog(prev => [{
      id: crypto.randomUUID(), timestamp: new Date().toLocaleString('en-GB', { hour12: false }),
      command, user: 'Ahmed Khan', pinVerified: status !== 'failed',
      status, breakerBefore: { mcb: mcbState, gcb: gcbState },
      breakerAfter: { mcb: mcbState, gcb: gcbState }, errorMessage,
    }, ...prev]);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Dashboard" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>

          {/* Controller profile honesty banner */}
          {profile && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-warning/5 border border-warning/30">
              <AlertTriangle size={16} className="text-warning mt-0.5 shrink-0" />
              <div className="text-[11px] text-muted-foreground leading-relaxed">
                <strong className="text-warning">Register map unverified.</strong> The {profile.brand} {profile.model} register
                addresses bundled with this profile are placeholders. Calibrate against the vendor GenComm/Modbus manual and
                validate 10 known-value reads before issuing commands in production.
              </div>
            </div>
          )}

          {/* ═══ SECTION 1: Live Status Header ═══ */}
          <div className="bg-card border border-border rounded-xl p-4 md:p-5 sticky top-0 z-20 backdrop-blur-sm bg-card/95">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              {/* LEFT */}
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <button onClick={() => navigate('/')}
                    className="p-1.5 rounded-lg hover:bg-secondary/50 transition-colors" title="Close & return to Dashboard">
                    <X size={18} className="text-muted-foreground" />
                  </button>
                  <h1 className="text-lg md:text-xl font-bold text-foreground">{unit.id}</h1>
                  <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground"><MapPin size={12} /> {unit.site}</span>
                  {profile && (
                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${brandBadge}`}>
                      {profile.brand} · {profile.model}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Mode</span>
                    <span className={`px-2.5 py-1 rounded-lg text-[12px] font-bold ${
                      currentMode === 'AUTO' ? 'bg-primary/15 text-primary' :
                      currentMode === 'MANUAL' ? 'bg-warning/15 text-warning' :
                      currentMode === 'TEST' ? 'bg-info/15 text-info' :
                      'bg-muted text-muted-foreground'
                    }`}>{currentMode}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      engineStatus === 'RUNNING' ? 'bg-primary animate-pulse' :
                      engineStatus === 'COOLING' ? 'bg-info animate-pulse' :
                      'bg-muted-foreground'
                    }`} />
                    <span className="text-[12px] font-medium text-foreground">{unit.engineState}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="text-muted-foreground">RPM: <strong className="text-foreground">{unit.rpm}</strong></span>
                    <span className="text-muted-foreground">V: <strong className="text-foreground">{unit.voltage}V</strong></span>
                    <span className="text-muted-foreground">Hz: <strong className="text-foreground">{unit.frequency}</strong></span>
                  </div>
                </div>
              </div>

              {/* RIGHT */}
              <div className="flex flex-col items-start lg:items-end gap-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <MainsStatusBadge status={mainsStatus} />
                  <LoadSourcePill source={loadSource} />
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <div className={`w-14 h-8 rounded-lg border-2 flex items-center justify-center text-[10px] font-bold ${
                      mcbState === 'CLOSED' ? 'border-primary bg-primary/10 text-primary' : 'border-muted-foreground/30 bg-muted/20 text-muted-foreground'
                    }`}>MCB</div>
                    <span className="text-[9px] text-muted-foreground mt-0.5 block">{mcbState}</span>
                  </div>
                  <div className="text-center">
                    <div className={`w-14 h-8 rounded-lg border-2 flex items-center justify-center text-[10px] font-bold ${
                      gcbState === 'CLOSED' ? 'border-primary bg-primary/10 text-primary' : 'border-muted-foreground/30 bg-muted/20 text-muted-foreground'
                    }`}>GCB</div>
                    <span className="text-[9px] text-muted-foreground mt-0.5 block">{gcbState}</span>
                  </div>
                </div>
                {auditLog.length > 0 && (
                  <div className="text-[10px] text-muted-foreground">
                    Last: {auditLog[0].command} {auditLog[0].status === 'success' ? '✓' : '✗'} by {auditLog[0].user}
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-[10px] text-muted-foreground">Comms: Online</span>
                </div>
              </div>
            </div>

            {/* Breaker Diagram */}
            <div className="mt-3">
              <BreakerDiagram mcb={mcbState} gcb={gcbState} mainsOk={mainsOk} genRunning={engineStatus === 'RUNNING'} />
            </div>
          </div>

          {/* ═══ SECTION 4: Transfer Sequence Animation ═══ */}
          {transferSteps.length > 0 && (
            <div className="bg-card border border-primary/20 rounded-xl p-4">
              <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-2 font-semibold">Live Transfer Sequence</div>
              <TransferStepper steps={transferSteps} />
            </div>
          )}

          {/* Auto-start info banner */}
          {available.autoStartInfo && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-info/5 border border-info/20">
              <Info size={18} className="text-info mt-0.5 shrink-0" />
              <div>
                <div className="text-[13px] font-bold text-info">Controller auto-starting</div>
                <div className="text-[11px] text-muted-foreground mt-1">
                  Mains failure detected. Controller is in AUTO mode and will handle start + transfer automatically. No manual intervention needed.
                </div>
              </div>
            </div>
          )}

          {/* ═══ SECTION 2: Pre-Start Safety Panel ═══ */}
          <div className="bg-card border border-border rounded-xl p-4 md:p-5">
            <div className="flex items-center gap-2 mb-4">
              <Shield size={16} className="text-primary" />
              <span className="text-[14px] font-semibold text-foreground">Pre-Start Safety Checklist</span>
              <span className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold ${allChecksPassed ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
                {allChecksPassed ? 'ALL PASS' : `${checklist.filter(c => !c.pass).length} FAIL`}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {checklist.map((item, i) => (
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
          <div className="bg-card border border-border rounded-xl p-4 md:p-5 space-y-5">
            <div className="flex items-center gap-2">
              <Power size={16} className="text-primary" />
              <span className="text-[14px] font-semibold text-foreground">Remote Commands</span>
              <span className="text-[10px] text-muted-foreground ml-auto">PIN-protected · Safety-checked · Audit-logged</span>
            </div>

            {/* ROW A: Primary Commands */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button onClick={() => initiateCommand('START')} disabled={!available.start || !canCommand || flowStep !== 'idle'}
                className="flex flex-col items-center justify-center gap-2 rounded-xl text-white font-bold transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed min-h-[120px] md:min-h-[160px] bg-green-600 hover:bg-green-700">
                <Power size={28} className="md:w-9 md:h-9" />
                <span className="text-[14px] md:text-[16px] tracking-wider">START</span>
                <span className="text-[10px] opacity-70 font-normal">Engine only · No load</span>
              </button>
              <button onClick={() => initiateCommand('START_ON_LOAD')} disabled={!available.startOnLoad || !canCommand || flowStep !== 'idle'}
                className="flex flex-col items-center justify-center gap-2 rounded-xl text-white font-bold transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed min-h-[120px] md:min-h-[160px] bg-emerald-700 hover:bg-emerald-800">
                <div className="flex items-center gap-1"><Power size={24} /><ArrowRight size={16} /></div>
                <span className="text-[14px] md:text-[16px] tracking-wider">START ON LOAD</span>
                <span className="text-[10px] opacity-70 font-normal">Engine + Transfer</span>
              </button>
              <button onClick={() => initiateCommand('STOP')} disabled={!available.stop || !canCommand || flowStep !== 'idle'}
                className="flex flex-col items-center justify-center gap-2 rounded-xl text-white font-bold transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed min-h-[120px] md:min-h-[160px] bg-red-600 hover:bg-red-700">
                <StopCircle size={28} className="md:w-9 md:h-9" />
                <span className="text-[14px] md:text-[16px] tracking-wider">STOP</span>
                <span className="text-[10px] opacity-70 font-normal">Cool-down + halt</span>
              </button>
              <button onClick={() => initiateCommand('FAULT_RESET')} disabled={!available.faultReset || !canCommand || flowStep !== 'idle'}
                className="flex flex-col items-center justify-center gap-2 rounded-xl text-white font-bold transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed min-h-[120px] md:min-h-[160px] bg-amber-600 hover:bg-amber-700">
                <RotateCcw size={28} className="md:w-9 md:h-9" />
                <span className="text-[14px] md:text-[16px] tracking-wider">RESET FAULT</span>
                <span className="text-[10px] opacity-70 font-normal">Clear alarm</span>
              </button>
            </div>

            {/* Disabled explanation */}
            {!allChecksPassed && (available.start || available.startOnLoad) && (
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-destructive/5 border border-destructive/15">
                <AlertTriangle size={14} className="text-destructive mt-0.5 shrink-0" />
                <span className="text-[11px] text-muted-foreground">
                  <strong className="text-destructive">START disabled:</strong>{' '}
                  {checklist.filter(c => !c.pass).map(c => c.label).join(', ')}
                </span>
              </div>
            )}

            {/* ROW B: Transfer Commands */}
            {(available.returnToMains || available.forceTransfer) && (
              <div className="flex gap-3">
                {available.returnToMains && (
                  <button onClick={() => initiateCommand('RETURN_TO_MAINS')} disabled={flowStep !== 'idle'}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-info/10 border border-info/25 text-info font-bold text-[13px] hover:bg-info/20 transition-all disabled:opacity-30">
                    <Zap size={16} /> RETURN TO MAINS
                  </button>
                )}
                {available.forceTransfer && (
                  <button onClick={() => initiateCommand('START_ON_LOAD')} disabled={flowStep !== 'idle'}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-warning/10 border border-warning/25 text-warning font-bold text-[13px] hover:bg-warning/20 transition-all disabled:opacity-30">
                    <Zap size={16} /> FORCE TRANSFER
                  </button>
                )}
              </div>
            )}

            {/* ROW C: Mode Selector */}
            <div>
              <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-2">Controller Mode</div>
              <div className="grid grid-cols-4 gap-2">
                {(['STOP', 'MANUAL', 'AUTO', 'TEST'] as ModeType[]).map(mode => (
                  <button key={mode} onClick={() => initiateMode(mode)}
                    disabled={currentMode === mode || !canCommand || flowStep !== 'idle'}
                    className={`px-3 py-2.5 rounded-xl text-[12px] md:text-[13px] font-bold transition-all border ${
                      currentMode === mode
                        ? mode === 'AUTO' ? 'bg-primary/15 border-primary/30 text-primary'
                        : mode === 'MANUAL' ? 'bg-warning/15 border-warning/30 text-warning'
                        : mode === 'TEST' ? 'bg-info/15 border-info/30 text-info'
                        : 'bg-muted border-border text-muted-foreground'
                        : 'bg-secondary/30 border-border text-foreground hover:bg-secondary/50 disabled:opacity-30'
                    }`}>
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* ROW D: Advanced */}
            <div>
              <button onClick={() => setAdvancedOpen(!advancedOpen)}
                className="flex items-center gap-2 text-[12px] text-muted-foreground hover:text-foreground transition-colors">
                {advancedOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />} Advanced Controls
              </button>
              {advancedOpen && (
                <div className="mt-3 flex flex-wrap gap-3">
                  <button onClick={() => initiateCommand('HORN_RESET')}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary/30 border border-border text-[12px] text-foreground hover:bg-secondary/50 transition-colors">
                    <Volume2 size={14} /> Horn Silence
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary/30 border border-border text-[12px] text-foreground hover:bg-secondary/50 transition-colors">
                    <Lightbulb size={14} /> Lamp Test
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary/30 border border-border text-[12px] text-foreground hover:bg-secondary/50 transition-colors">
                    <ArrowLeftRight size={14} /> Transfer Test
                  </button>
                  {available.emergencyStop && (
                    <button onClick={() => initiateCommand('EMERGENCY_STOP')}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-destructive/10 border border-destructive/25 text-[12px] text-destructive font-bold hover:bg-destructive/20 transition-colors">
                      <OctagonX size={14} /> Emergency Stop
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ═══ SECTION 5: Breaker Diagram ═══ */}
          <div className="bg-card border border-border rounded-xl p-4 md:p-5">
            <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-3 font-semibold">Single-Line Breaker Diagram</div>
            <BreakerDiagram mcb={mcbState} gcb={gcbState} mainsOk={mainsOk} genRunning={engineStatus === 'RUNNING'} />
          </div>

          {/* Audit Log */}
          {auditLog.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-4 md:p-5">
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
                      <th className="text-left py-2 px-2 text-muted-foreground font-medium">MCB→</th>
                      <th className="text-left py-2 px-2 text-muted-foreground font-medium">GCB→</th>
                      <th className="text-left py-2 px-2 text-muted-foreground font-medium">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLog.map(e => (
                      <tr key={e.id} className="border-b border-border/30">
                        <td className="py-2 px-2 text-muted-foreground font-mono">{e.timestamp}</td>
                        <td className="py-2 px-2 font-medium text-foreground">{e.command}</td>
                        <td className="py-2 px-2 text-foreground">{e.user}</td>
                        <td className="py-2 px-2 text-center">{e.pinVerified ? <CheckCircle2 size={13} className="inline text-primary" /> : <XCircle size={13} className="inline text-destructive" />}</td>
                        <td className="py-2 px-2 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            e.status === 'success' ? 'bg-primary/10 text-primary' : e.status === 'failed' ? 'bg-destructive/10 text-destructive' : e.status === 'cancelled' ? 'bg-muted text-muted-foreground' : 'bg-warning/10 text-warning'
                          }`}>{e.status.toUpperCase()}</span>
                        </td>
                        <td className="py-2 px-2 text-[10px] text-muted-foreground">{e.breakerBefore.mcb}→{e.breakerAfter.mcb}</td>
                        <td className="py-2 px-2 text-[10px] text-muted-foreground">{e.breakerBefore.gcb}→{e.breakerAfter.gcb}</td>
                        <td className="py-2 px-2 text-muted-foreground">{e.errorMessage || '—'}</td>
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
                Controller handles all safety, breaker timing, and interlocks locally. Platform sends intent and monitors state.
                Profile: {profile?.brand} {profile?.model} · {profile?.registers.command.commandStyle === 'bit_set' ? 'Bit-set' : 'Single-write'} command style.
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
                Enter your 6-digit PIN to <strong className="text-foreground">
                  {pendingCommand ? `${pendingCommand.replace(/_/g, ' ')} ${unit.id}` : `change mode to ${pendingMode}`}
                </strong>
              </div>
              {pendingMode && <div className="text-[10px] text-warning mb-3">{modeDescriptions[pendingMode]}</div>}
              <input type="password" value={pin}
                onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setPinError(''); }}
                onKeyDown={e => e.key === 'Enter' && pin.length === 6 && handlePinSubmit()}
                placeholder="● ● ● ● ● ●"
                className="w-full px-4 py-4 rounded-xl bg-secondary/30 border border-border text-[20px] text-foreground text-center tracking-[0.6em] font-mono focus:outline-none focus:ring-2 focus:ring-primary/50 mb-2"
                autoFocus inputMode="numeric" />
              {pinError && <div className="text-[11px] text-destructive mb-2">{pinError}</div>}
              <div className="flex gap-3 mt-3">
                <button onClick={cancelFlow} className="flex-1 py-3 rounded-xl bg-secondary text-foreground font-semibold text-[13px] border border-border">Cancel</button>
                <button onClick={handlePinSubmit} disabled={pin.length < 6}
                  className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-[13px] hover:bg-primary/90 disabled:opacity-40">Verify</button>
              </div>
            </div>
          </div>
        )}

        {/* Checklist Confirm Modal */}
        {flowStep === 'checklist' && (
          <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-4" onClick={cancelFlow}>
            <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-[480px] shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Shield size={18} className="text-primary" />
                  <span className="text-[16px] font-semibold text-foreground">Confirm {pendingCommand?.replace(/_/g, ' ')}</span>
                </div>
                <button onClick={cancelFlow} className="p-1.5 rounded-lg hover:bg-secondary/50"><X size={16} className="text-muted-foreground" /></button>
              </div>

              {pendingCommand === 'START_ON_LOAD' && (
                <div className="text-[12px] text-foreground mb-3 p-3 rounded-lg bg-secondary/20 border border-border">
                  <p className="font-medium mb-1">This will:</p>
                  <ol className="list-decimal pl-4 text-[11px] text-muted-foreground space-y-0.5">
                    <li>Start engine</li>
                    <li>Open mains breaker (MCB)</li>
                    <li>Transfer load to genset (~1–2s power interruption)</li>
                  </ol>
                  <p className="mt-2 text-[11px]">
                    Mains: <strong className={mainsStatus === 'OK' ? 'text-primary' : 'text-destructive'}>{mainsStatus}</strong> · Supplying {unit.powerKW} kW · Mode: {currentMode}
                  </p>
                </div>
              )}

              <div className="space-y-2 mb-4 max-h-[250px] overflow-y-auto">
                {checklist.map((item, i) => (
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
              <button onClick={() => { if (allChecksPassed && checklistConfirmed) startCountdown(); }}
                disabled={!allChecksPassed || !checklistConfirmed}
                className="w-full py-3 rounded-xl bg-green-600 text-white font-semibold text-[13px] hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                Proceed to {pendingCommand?.replace(/_/g, ' ')}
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

              {available.stopWarning === 'blackout' && (
                <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <div className="flex items-center gap-2 text-destructive font-bold text-[14px]">
                    <AlertTriangle size={18} /> ⚠ MAINS IS DOWN
                  </div>
                  <div className="text-[12px] text-destructive/80 mt-1">
                    Stopping genset will cause <strong>BLACKOUT</strong> at {unit.site}.
                    Site currently consuming <strong>{unit.powerKW} kW</strong>.
                  </div>
                </div>
              )}

              <div className="mb-4">
                <label className="text-[11px] text-muted-foreground mb-1 block">Type "<strong className="text-foreground">STOP {unit.id}</strong>" to confirm:</label>
                <input value={stopTyped} onChange={e => setStopTyped(e.target.value)} placeholder={`STOP ${unit.id}`}
                  className="w-full px-3 py-2.5 rounded-lg bg-secondary/30 border border-border text-[13px] text-foreground font-mono focus:outline-none focus:ring-2 focus:ring-destructive/50"
                  autoFocus />
              </div>

              <button onClick={() => { if (stopTyped === `STOP ${unit.id}`) startCountdown(); }}
                disabled={stopTyped !== `STOP ${unit.id}`}
                className="w-full py-3 rounded-xl bg-red-600 text-white font-semibold text-[13px] hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                {available.stopWarning === 'blackout' ? 'Stop Anyway — Blackout Risk' : 'Confirm Stop'}
              </button>
            </div>
          </div>
        )}

        {/* Countdown Modal */}
        {flowStep === 'countdown' && (
          <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-2xl p-8 w-full max-w-[380px] shadow-2xl text-center">
              <div className="text-[16px] font-semibold text-foreground mb-1">
                {pendingMode ? `Switching to ${pendingMode}` : `Executing ${pendingCommand?.replace(/_/g, ' ')}`}
              </div>
              <div className="text-[12px] text-muted-foreground mb-6">{unit.id}</div>
              <div className="relative w-28 h-28 mx-auto mb-6">
                <svg className="w-28 h-28" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--border))" strokeWidth="5" />
                  <circle cx="50" cy="50" r="42" fill="none"
                    stroke={pendingCommand === 'STOP' || pendingCommand === 'EMERGENCY_STOP' ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'}
                    strokeWidth="5" strokeDasharray={2 * Math.PI * 42}
                    strokeDashoffset={2 * Math.PI * 42 * (1 - countdown / 5)}
                    strokeLinecap="round" transform="rotate(-90 50 50)"
                    style={{ transition: 'stroke-dashoffset 1s linear' }} />
                  <text x="50" y="56" textAnchor="middle"
                    fill={pendingCommand === 'STOP' || pendingCommand === 'EMERGENCY_STOP' ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'}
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
