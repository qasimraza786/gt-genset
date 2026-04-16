import { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import AssetTokenPicker from '@/components/reports/AssetTokenPicker';
import { type GensetUnit, gensets } from '@/data/gensets';
import { getProfileForBrand, getProfileBadgeColor } from '@/data/controllerProfiles';
import { toast } from 'sonner';
import {
  Power, StopCircle, RotateCcw, Shield, AlertTriangle, CheckCircle2, XCircle,
  Loader2, Lock, X, Users, ArrowRight, OctagonX, Clock
} from 'lucide-react';

type BulkCommand = 'START' | 'START_ON_LOAD' | 'STOP' | 'FAULT_RESET' | 'SCHEDULED_TEST';
type RowStatus = 'pending' | 'dispatched' | 'confirmed' | 'failed';

interface BulkRow {
  genset: GensetUnit;
  status: RowStatus;
  error?: string;
  sentAt?: string;
}

export default function BulkControlPage() {
  const [selected, setSelected] = useState<GensetUnit[]>([]);
  const [showPin, setShowPin] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSecondApproval, setShowSecondApproval] = useState(false);
  const [pendingCommand, setPendingCommand] = useState<BulkCommand | null>(null);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinAttempts, setPinAttempts] = useState(0);
  const [pinLocked, setPinLocked] = useState(false);
  const [typedConfirm, setTypedConfirm] = useState('');
  const [executing, setExecuting] = useState(false);
  const [rows, setRows] = useState<BulkRow[]>([]);

  const DEMO_PIN = '123456';
  const needsSecondApproval = selected.length > 10;

  const initiate = (cmd: BulkCommand) => {
    if (selected.length === 0) { toast.warning('Select gensets first'); return; }
    if (selected.length > 20) { toast.error('Maximum 20 gensets for bulk operations'); return; }
    if (pinLocked) { toast.error('PIN locked for 15 minutes'); return; }
    setPendingCommand(cmd);
    setPin(''); setPinError(''); setTypedConfirm('');
    setShowPin(true);
  };

  const handlePinSubmit = () => {
    if (pin !== DEMO_PIN) {
      const attempts = pinAttempts + 1;
      setPinAttempts(attempts);
      if (attempts >= 3) {
        setPinLocked(true);
        setTimeout(() => { setPinLocked(false); setPinAttempts(0); }, 15 * 60 * 1000);
        toast.error('PIN locked for 15 minutes');
        cancelAll();
        return;
      }
      setPinError(`Invalid PIN. ${3 - attempts} remaining. (Demo: 123456)`);
      return;
    }
    setPinAttempts(0);
    setShowPin(false);
    if (needsSecondApproval) {
      setShowSecondApproval(true);
    } else {
      setShowConfirm(true);
    }
  };

  const handleSecondApproval = () => {
    setShowSecondApproval(false);
    setShowConfirm(true);
    toast.success('Second admin approval simulated');
  };

  const cmdLabel = (cmd: BulkCommand | null) => {
    switch (cmd) {
      case 'START': return 'start (test)';
      case 'START_ON_LOAD': return 'start on load';
      case 'STOP': return 'stop';
      case 'FAULT_RESET': return 'reset fault';
      case 'SCHEDULED_TEST': return 'scheduled test on load';
      default: return '';
    }
  };

  const expectedText = `Confirm ${cmdLabel(pendingCommand)} ${selected.length} gensets`;

  const handleConfirmExecute = () => {
    if (typedConfirm !== expectedText) return;
    setShowConfirm(false);
    executeBulk();
  };

  const executeBulk = useCallback(() => {
    setExecuting(true);
    const initial: BulkRow[] = selected.map(g => ({ genset: g, status: 'pending' }));
    setRows(initial);

    selected.forEach((g, i) => {
      // Staggered 10s between commands (2s for demo)
      setTimeout(() => {
        setRows(prev => prev.map(r =>
          r.genset.id === g.id ? { ...r, status: 'dispatched', sentAt: new Date().toLocaleTimeString('en-GB', { hour12: false }) } : r
        ));

        setTimeout(() => {
          const success = Math.random() > 0.1;
          setRows(prev => prev.map(r =>
            r.genset.id === g.id ? { ...r, status: success ? 'confirmed' : 'failed', error: success ? undefined : 'Controller timeout' } : r
          ));

          if (i === selected.length - 1) {
            setTimeout(() => {
              setExecuting(false);
              toast.success(`Bulk ${cmdLabel(pendingCommand)} complete`);
            }, 1000);
          }
        }, 3000);
      }, i * 2000);
    });
  }, [selected, pendingCommand]);

  const cancelAll = () => {
    setShowPin(false); setShowConfirm(false); setShowSecondApproval(false);
    setPendingCommand(null); setPin(''); setTypedConfirm('');
  };

  const cmdColor = (cmd: BulkCommand) => {
    switch (cmd) {
      case 'START': return 'bg-green-600 hover:bg-green-700';
      case 'START_ON_LOAD': return 'bg-emerald-700 hover:bg-emerald-800';
      case 'STOP': return 'bg-red-600 hover:bg-red-700';
      case 'FAULT_RESET': return 'bg-amber-600 hover:bg-amber-700';
      case 'SCHEDULED_TEST': return 'bg-info hover:bg-info/90';
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Dashboard" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>

          <div>
            <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Shield size={22} className="text-destructive" /> Bulk Fleet Control
            </h1>
            <p className="text-[12px] text-muted-foreground mt-1">
              Super Admin only · Emergency stop, scheduled test starts · Max 20 gensets · PIN + typed confirmation + 2nd admin approval
            </p>
          </div>

          {/* Safety Warning */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-destructive/5 border border-destructive/15">
            <AlertTriangle size={18} className="text-destructive mt-0.5 shrink-0" />
            <div>
              <div className="text-[13px] font-bold text-destructive">Caution: Bulk commands affect multiple assets simultaneously</div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Commands staggered 10s apart to prevent grid surge. Each individually verified against controller.
                Operations &gt;10 gensets require second admin approval within 5 minutes.
              </div>
            </div>
          </div>

          {/* Asset Picker */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h3 className="text-[14px] font-semibold text-foreground mb-3">Select Gensets (max 20)</h3>
            <AssetTokenPicker selected={selected} onChange={setSelected} max={20} />
          </div>

          {/* Command Buttons */}
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Power size={16} className="text-primary" />
              <span className="text-[14px] font-semibold text-foreground">Bulk Commands</span>
              <span className="text-[11px] text-muted-foreground ml-auto">{selected.length} gensets selected</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {([
                { cmd: 'START' as BulkCommand, label: 'Bulk Start (Test)', icon: Power, sub: 'Engine only' },
                { cmd: 'START_ON_LOAD' as BulkCommand, label: 'Bulk Start on Load', icon: ArrowRight, sub: 'Engine + transfer' },
                { cmd: 'STOP' as BulkCommand, label: 'Bulk Stop', icon: StopCircle, sub: 'Cool-down + halt' },
                { cmd: 'FAULT_RESET' as BulkCommand, label: 'Bulk Reset', icon: RotateCcw, sub: 'Clear faults' },
                { cmd: 'SCHEDULED_TEST' as BulkCommand, label: 'Scheduled Test', icon: Clock, sub: 'Test on load' },
              ]).map(btn => (
                <button key={btn.cmd} onClick={() => initiate(btn.cmd)} disabled={executing || selected.length === 0}
                  className={`flex flex-col items-center gap-2 py-5 rounded-xl text-white font-bold transition-all shadow-lg disabled:opacity-30 disabled:cursor-not-allowed min-h-[100px] ${cmdColor(btn.cmd)}`}>
                  <btn.icon size={24} />
                  <span className="text-[12px]">{btn.label}</span>
                  <span className="text-[9px] opacity-70 font-normal">{btn.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Progress Table */}
          {rows.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[14px] font-semibold text-foreground">Execution Progress</span>
                {executing && <Loader2 size={14} className="text-primary animate-spin" />}
                <span className="ml-auto text-[11px] text-muted-foreground">
                  {rows.filter(r => r.status === 'confirmed').length}/{rows.length} confirmed ·{' '}
                  {rows.filter(r => r.status === 'failed').length} failed
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-2 text-muted-foreground font-medium">Genset</th>
                      <th className="text-left py-2 px-2 text-muted-foreground font-medium">Site</th>
                      <th className="text-left py-2 px-2 text-muted-foreground font-medium">Controller</th>
                      <th className="text-center py-2 px-2 text-muted-foreground font-medium">Sent At</th>
                      <th className="text-center py-2 px-2 text-muted-foreground font-medium">Status</th>
                      <th className="text-left py-2 px-2 text-muted-foreground font-medium">Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(row => {
                      const profile = getProfileForBrand(row.genset.controller);
                      const badge = profile ? getProfileBadgeColor(profile.brand) : '';
                      return (
                        <tr key={row.genset.id} className="border-b border-border/30">
                          <td className="py-2.5 px-2 font-medium text-foreground">{row.genset.id}</td>
                          <td className="py-2.5 px-2 text-muted-foreground">{row.genset.site}</td>
                          <td className="py-2.5 px-2">
                            {profile && <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${badge}`}>{profile.brand}</span>}
                          </td>
                          <td className="py-2.5 px-2 text-center text-muted-foreground font-mono text-[10px]">{row.sentAt || '—'}</td>
                          <td className="py-2.5 px-2 text-center">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.status === 'confirmed' ? 'bg-primary/10 text-primary' :
                              row.status === 'failed' ? 'bg-destructive/10 text-destructive' :
                              row.status === 'dispatched' ? 'bg-info/10 text-info' :
                              'bg-secondary text-muted-foreground'
                            }`}>
                              {row.status === 'dispatched' && <Loader2 size={10} className="animate-spin" />}
                              {row.status === 'confirmed' && <CheckCircle2 size={10} />}
                              {row.status === 'failed' && <XCircle size={10} />}
                              {row.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-destructive text-[11px]">{row.error || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* PIN Modal */}
        {showPin && (
          <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-4" onClick={cancelAll}>
            <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-[400px] shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Lock size={18} className="text-primary" />
                  <span className="text-[16px] font-semibold text-foreground">PIN Authentication</span>
                </div>
                <button onClick={cancelAll} className="p-1.5 rounded-lg hover:bg-secondary/50"><X size={16} className="text-muted-foreground" /></button>
              </div>
              <div className="text-[12px] text-muted-foreground mb-4">
                Bulk <strong className="text-foreground">{cmdLabel(pendingCommand)}</strong> for <strong className="text-foreground">{selected.length} gensets</strong>
              </div>
              <input type="password" value={pin}
                onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setPinError(''); }}
                onKeyDown={e => e.key === 'Enter' && pin.length === 6 && handlePinSubmit()}
                placeholder="● ● ● ● ● ●"
                className="w-full px-4 py-4 rounded-xl bg-secondary/30 border border-border text-[20px] text-foreground text-center tracking-[0.6em] font-mono focus:outline-none focus:ring-2 focus:ring-primary/50 mb-2"
                autoFocus inputMode="numeric" />
              {pinError && <div className="text-[11px] text-destructive mb-2">{pinError}</div>}
              <div className="flex gap-3 mt-3">
                <button onClick={cancelAll} className="flex-1 py-3 rounded-xl bg-secondary text-foreground font-semibold text-[13px] border border-border">Cancel</button>
                <button onClick={handlePinSubmit} disabled={pin.length < 6}
                  className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-[13px] hover:bg-primary/90 disabled:opacity-40">Verify</button>
              </div>
            </div>
          </div>
        )}

        {/* Second Admin Approval Modal */}
        {showSecondApproval && (
          <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-4" onClick={cancelAll}>
            <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-[420px] shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users size={18} className="text-warning" />
                  <span className="text-[16px] font-semibold text-foreground">Second Admin Approval Required</span>
                </div>
                <button onClick={cancelAll} className="p-1.5 rounded-lg hover:bg-secondary/50"><X size={16} className="text-muted-foreground" /></button>
              </div>
              <div className="text-[12px] text-muted-foreground mb-4">
                Bulk operation on <strong className="text-foreground">{selected.length} gensets</strong> requires a second admin to approve within 5 minutes.
              </div>
              <div className="p-3 rounded-lg bg-warning/5 border border-warning/20 text-[11px] text-muted-foreground mb-4">
                In production, this would send a push notification to available admins. For demo, click approve below.
              </div>
              <button onClick={handleSecondApproval}
                className="w-full py-3 rounded-xl bg-warning text-warning-foreground font-semibold text-[13px] hover:bg-warning/90 transition-colors">
                Simulate Second Admin Approval
              </button>
            </div>
          </div>
        )}

        {/* Typed Confirmation Modal */}
        {showConfirm && (
          <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-4" onClick={cancelAll}>
            <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-[480px] shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={18} className="text-destructive" />
                  <span className="text-[16px] font-semibold text-foreground">Confirm Bulk {cmdLabel(pendingCommand)}</span>
                </div>
                <button onClick={cancelAll} className="p-1.5 rounded-lg hover:bg-secondary/50"><X size={16} className="text-muted-foreground" /></button>
              </div>

              <div className="text-[12px] text-muted-foreground mb-3">
                You are about to <strong className="text-foreground">{cmdLabel(pendingCommand)}</strong>{' '}
                <strong className="text-foreground">{selected.length} gensets</strong>.
                Commands will be staggered 10 seconds apart.
              </div>

              <div className="mb-3 p-3 rounded-lg bg-secondary/20 max-h-32 overflow-y-auto">
                <div className="flex flex-wrap gap-1">
                  {selected.map(g => {
                    const p = getProfileForBrand(g.controller);
                    return (
                      <span key={g.id} className="px-2 py-0.5 rounded bg-secondary text-[10px] font-medium text-foreground">
                        {g.id} <span className="text-muted-foreground">({p?.brand})</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="mb-4">
                <label className="text-[11px] text-muted-foreground mb-1 block">
                  Type "<strong className="text-foreground">{expectedText}</strong>" to proceed:
                </label>
                <input value={typedConfirm} onChange={e => setTypedConfirm(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-secondary/30 border border-border text-[12px] text-foreground focus:outline-none focus:ring-2 focus:ring-destructive/50"
                  autoFocus />
              </div>

              <button onClick={handleConfirmExecute} disabled={typedConfirm !== expectedText}
                className={`w-full py-3 rounded-xl font-semibold text-[13px] text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                  pendingCommand === 'STOP' ? 'bg-red-600 hover:bg-red-700' :
                  pendingCommand === 'START' || pendingCommand === 'START_ON_LOAD' ? 'bg-green-600 hover:bg-green-700' :
                  'bg-amber-600 hover:bg-amber-700'
                }`}>
                Execute Bulk {cmdLabel(pendingCommand)}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
