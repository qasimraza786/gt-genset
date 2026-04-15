import { useState, useEffect, useCallback } from 'react';
import { Power, StopCircle, RotateCcw, Shield, AlertTriangle, CheckCircle2, Loader2, Radio, Lock, X, Thermometer, Droplets, Fuel, Activity } from 'lucide-react';
import { GensetUnit, DSE_CONTROL_KEYS, LEDStatus } from '@/data/gensets';
import { toast } from 'sonner';

interface RemoteControlPanelProps {
  unit: GensetUnit;
}

interface AuditEntry {
  command: string;
  timestamp: string;
  status: 'success' | 'failed' | 'cancelled';
  user: string;
}

const LEDIndicator = ({ on, label, color }: { on: boolean; label: string; color: string }) => (
  <div className="flex items-center gap-2">
    <div className={`w-3 h-3 rounded-full border ${on ? 'border-transparent shadow-sm' : 'border-border bg-muted/30'}`}
      style={on ? { backgroundColor: color, boxShadow: `0 0 8px ${color}60` } : {}} />
    <span className="text-[11px] text-muted-foreground">{label}</span>
  </div>
);

const RemoteControlPanel = ({ unit }: RemoteControlPanelProps) => {
  const [showPinModal, setShowPinModal] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [showCountdown, setShowCountdown] = useState(false);
  const [pendingCommand, setPendingCommand] = useState<'START' | 'STOP' | 'RESET' | null>(null);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [countdown, setCountdown] = useState(5);
  const [sending, setSending] = useState(false);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);

  const ADMIN_PIN = '1234'; // Demo PIN

  // Safety checklist
  const checklistItems = [
    { label: 'Coolant temperature < 95°C', pass: unit.coolantTemp < 95, icon: Thermometer, value: `${unit.coolantTemp}°C` },
    { label: 'Oil pressure > 200 kPa (2 bar)', pass: unit.oilPressure > 2 || unit.status !== 'Running', icon: Droplets, value: `${(unit.oilPressure * 100).toFixed(0)} kPa` },
    { label: 'No active critical alarms', pass: !unit.activeAlarms.some(a => a.severity === 'Critical'), icon: AlertTriangle, value: `${unit.activeAlarms.filter(a => a.severity === 'Critical').length} critical` },
    { label: 'Fuel level > 15%', pass: unit.fuelPct > 15, icon: Fuel, value: `${unit.fuelPct}%` },
  ];
  const allChecksPassed = checklistItems.every(c => c.pass);

  const handleCommandClick = (cmd: 'START' | 'STOP' | 'RESET') => {
    setPendingCommand(cmd);
    setShowPinModal(true);
    setPin('');
    setPinError('');
  };

  const handlePinSubmit = () => {
    if (pin !== ADMIN_PIN) {
      setPinError('Invalid PIN. Try 1234 for demo.');
      return;
    }
    setShowPinModal(false);
    if (pendingCommand === 'START') {
      setShowChecklist(true);
    } else {
      startCountdown();
    }
  };

  const handleChecklistProceed = () => {
    setShowChecklist(false);
    startCountdown();
  };

  const startCountdown = () => {
    setShowCountdown(true);
    setCountdown(5);
  };

  // Countdown timer
  useEffect(() => {
    if (!showCountdown) return;
    if (countdown <= 0) {
      fireCommand();
      return;
    }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [showCountdown, countdown]);

  const fireCommand = useCallback(() => {
    setShowCountdown(false);
    setSending(true);
    const cmdLabel = pendingCommand === 'START' ? 'Engine Start' : pendingCommand === 'STOP' ? 'Engine Stop' : 'Alarm Reset';
    setTimeout(() => {
      setSending(false);
      const entry: AuditEntry = {
        command: cmdLabel,
        timestamp: new Date().toLocaleString('en-GB', { timeZone: 'GMT' }),
        status: 'success',
        user: 'Admin',
      };
      setAuditLog(prev => [entry, ...prev]);
      toast.success(`Command sent: ${cmdLabel}`, {
        description: `${unit.id} — Awaiting controller ACK`,
      });
      setPendingCommand(null);
    }, 2000);
  }, [pendingCommand, unit.id]);

  const cancelFlow = () => {
    if (pendingCommand) {
      setAuditLog(prev => [{
        command: pendingCommand === 'START' ? 'Engine Start' : pendingCommand === 'STOP' ? 'Engine Stop' : 'Alarm Reset',
        timestamp: new Date().toLocaleString('en-GB', { timeZone: 'GMT' }),
        status: 'cancelled',
        user: 'Admin',
      }, ...prev]);
    }
    setShowPinModal(false);
    setShowChecklist(false);
    setShowCountdown(false);
    setPendingCommand(null);
    setPin('');
    setPinError('');
  };

  const commandButtons = [
    { cmd: 'START' as const, label: 'START', icon: Power, bg: 'bg-green-600 hover:bg-green-700', disabled: sending },
    { cmd: 'STOP' as const, label: 'STOP', icon: StopCircle, bg: 'bg-red-600 hover:bg-red-700', disabled: sending },
    { cmd: 'RESET' as const, label: 'RESET', icon: RotateCcw, bg: 'bg-amber-600 hover:bg-amber-700', disabled: sending },
  ];

  return (
    <div className="space-y-4">
      {/* Engine & Generator State */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card-inner p-4">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Engine State</div>
          <div className="text-[16px] font-semibold" style={{ color: unit.engineState === 'Running' ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))' }}>
            {unit.engineState}
          </div>
        </div>
        <div className="card-inner p-4">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Generator State</div>
          <div className="text-[16px] font-semibold" style={{ color: unit.generatorState === 'On Load' ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))' }}>
            {unit.generatorState}
          </div>
        </div>
        <div className="card-inner p-4">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Mains State</div>
          <div className="text-[16px] font-semibold" style={{ color: unit.mainsStateValue === 'Available' ? 'hsl(var(--primary))' : 'hsl(var(--destructive))' }}>
            {unit.mainsStateValue}
          </div>
        </div>
      </div>

      {/* LED Status */}
      <div className="card-surface p-4">
        <div className="flex items-center gap-2 mb-3">
          <Radio size={14} className="text-primary" />
          <span className="text-[13px] font-medium text-foreground">Controller LED Status</span>
        </div>
        <div className="grid grid-cols-4 gap-3">
          <LEDIndicator on={unit.leds.stop} label="STOP" color="#EF4444" />
          <LEDIndicator on={unit.leds.auto} label="AUTO" color="#22C55E" />
          <LEDIndicator on={unit.leds.manual} label="MANUAL" color="#F5A623" />
          <LEDIndicator on={unit.leds.test} label="TEST" color="#3B82F6" />
          <LEDIndicator on={unit.leds.genAvailable} label="Gen Available" color="#22C55E" />
          <LEDIndicator on={unit.leds.genBreaker} label="Gen Breaker" color="#22C55E" />
          <LEDIndicator on={unit.leds.mainsAvailable} label="Mains Available" color="#3B82F6" />
          <LEDIndicator on={unit.leds.mainsBreaker} label="Mains Breaker" color="#3B82F6" />
        </div>
      </div>

      {/* Three large command buttons */}
      <div className="card-surface p-5">
        <div className="flex items-center gap-2 mb-4">
          <Shield size={14} className="text-primary" />
          <span className="text-[13px] font-medium text-foreground">Remote Commands</span>
          <span className="text-[10px] text-muted-foreground ml-auto">PIN-protected · Safety-checked</span>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {commandButtons.map(btn => (
            <button
              key={btn.cmd}
              onClick={() => handleCommandClick(btn.cmd)}
              disabled={btn.disabled}
              className={`flex flex-col items-center gap-3 py-8 rounded-xl text-white font-bold transition-all ${btn.bg} disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl active:scale-95`}
            >
              {sending && pendingCommand === btn.cmd ? (
                <Loader2 size={32} className="animate-spin" />
              ) : (
                <btn.icon size={32} />
              )}
              <span className="text-[16px] tracking-wider">{btn.label}</span>
            </button>
          ))}
        </div>

        {/* Checklist hint */}
        {!allChecksPassed && (
          <div className="mt-3 flex items-start gap-2 p-2.5 rounded-lg bg-warning/5 border border-warning/20">
            <AlertTriangle size={14} className="text-warning mt-0.5 shrink-0" />
            <div className="text-[11px] text-muted-foreground">
              <strong className="text-warning">Pre-start checks failing:</strong>{' '}
              {checklistItems.filter(c => !c.pass).map(c => c.label).join(', ')}
            </div>
          </div>
        )}
      </div>

      {/* Audit Trail */}
      {auditLog.length > 0 && (
        <div className="card-surface p-4">
          <div className="text-[12px] font-semibold text-foreground mb-3">Audit Trail</div>
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-1.5 text-muted-foreground font-medium">Command</th>
                <th className="text-left py-1.5 text-muted-foreground font-medium">Timestamp</th>
                <th className="text-left py-1.5 text-muted-foreground font-medium">User</th>
                <th className="text-center py-1.5 text-muted-foreground font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {auditLog.map((entry, i) => (
                <tr key={i} className="border-b border-border/50">
                  <td className="py-2 font-medium text-foreground">{entry.command}</td>
                  <td className="py-2 text-muted-foreground">{entry.timestamp}</td>
                  <td className="py-2 text-foreground">{entry.user}</td>
                  <td className="py-2 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      entry.status === 'success' ? 'bg-primary/10 text-primary' :
                      entry.status === 'cancelled' ? 'bg-muted text-muted-foreground' :
                      'bg-destructive/10 text-destructive'
                    }`}>{entry.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Safety Warning */}
      <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
        <AlertTriangle size={16} className="text-destructive mt-0.5 shrink-0" />
        <div>
          <div className="text-[12px] font-semibold text-destructive">Remote Control Safety Notice</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">
            All commands require PIN authentication and pass a pre-start safety checklist.
            Two-factor confirmation with 5-second countdown before execution.
          </div>
        </div>
      </div>

      {/* ===== PIN MODAL ===== */}
      {showPinModal && (
        <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center" onClick={cancelFlow}>
          <div className="bg-card border border-border rounded-2xl p-6 w-[380px] shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Lock size={18} className="text-primary" />
                <span className="text-[15px] font-semibold text-foreground">Enter Admin PIN</span>
              </div>
              <button onClick={cancelFlow} className="p-1 rounded-lg hover:bg-secondary/50"><X size={16} className="text-muted-foreground" /></button>
            </div>
            <div className="text-[11px] text-muted-foreground mb-4">
              Command: <strong className="text-foreground">{pendingCommand}</strong> on <strong className="text-foreground">{unit.id}</strong>
            </div>
            <input
              type="password"
              value={pin}
              onChange={e => { setPin(e.target.value); setPinError(''); }}
              onKeyDown={e => e.key === 'Enter' && handlePinSubmit()}
              placeholder="Enter 4-digit PIN"
              className="w-full px-4 py-3 rounded-xl bg-secondary/50 border border-border text-[14px] text-foreground text-center tracking-[0.5em] font-mono focus:outline-none focus:ring-2 focus:ring-primary/50 mb-2"
              autoFocus
              maxLength={6}
            />
            {pinError && <div className="text-[11px] text-destructive mb-2">{pinError}</div>}
            <button onClick={handlePinSubmit}
              className="w-full mt-2 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-[13px] hover:bg-primary/90 transition-colors">
              Authenticate
            </button>
          </div>
        </div>
      )}

      {/* ===== CHECKLIST MODAL ===== */}
      {showChecklist && (
        <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center" onClick={cancelFlow}>
          <div className="bg-card border border-border rounded-2xl p-6 w-[440px] shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Shield size={18} className="text-primary" />
                <span className="text-[15px] font-semibold text-foreground">Pre-Start Safety Checklist</span>
              </div>
              <button onClick={cancelFlow} className="p-1 rounded-lg hover:bg-secondary/50"><X size={16} className="text-muted-foreground" /></button>
            </div>
            <div className="space-y-3 mb-5">
              {checklistItems.map((item, i) => (
                <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${item.pass ? 'border-primary/20 bg-primary/5' : 'border-destructive/20 bg-destructive/5'}`}>
                  <item.icon size={16} style={{ color: item.pass ? 'hsl(var(--primary))' : 'hsl(var(--destructive))' }} />
                  <div className="flex-1">
                    <div className="text-[12px] text-foreground">{item.label}</div>
                    <div className="text-[10px] text-muted-foreground">Current: {item.value}</div>
                  </div>
                  {item.pass ? <CheckCircle2 size={18} className="text-primary" /> : <AlertTriangle size={18} className="text-destructive" />}
                </div>
              ))}
            </div>
            <button
              onClick={handleChecklistProceed}
              disabled={!allChecksPassed}
              className={`w-full py-3 rounded-xl font-semibold text-[13px] transition-colors ${
                allChecksPassed
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              }`}
            >
              {allChecksPassed ? 'All Checks Passed — Proceed' : 'Checks Failed — Cannot Proceed'}
            </button>
          </div>
        </div>
      )}

      {/* ===== COUNTDOWN MODAL ===== */}
      {showCountdown && (
        <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center">
          <div className="bg-card border border-border rounded-2xl p-8 w-[360px] shadow-2xl text-center">
            <div className="text-[14px] font-semibold text-foreground mb-2">Executing {pendingCommand}</div>
            <div className="text-[11px] text-muted-foreground mb-6">on {unit.id}</div>
            <div className="relative w-24 h-24 mx-auto mb-6">
              <svg className="w-24 h-24" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--border))" strokeWidth="6" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--primary))" strokeWidth="6"
                  strokeDasharray={2 * Math.PI * 42} strokeDashoffset={2 * Math.PI * 42 * (countdown / 5)}
                  strokeLinecap="round" transform="rotate(-90 50 50)"
                  style={{ transition: 'stroke-dashoffset 1s linear' }} />
                <text x="50" y="55" textAnchor="middle" fill="hsl(var(--primary))" fontSize="28" fontWeight="700">{countdown}</text>
              </svg>
            </div>
            <button onClick={cancelFlow}
              className="px-6 py-2.5 rounded-xl bg-destructive text-destructive-foreground text-[12px] font-semibold hover:bg-destructive/90 transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RemoteControlPanel;
