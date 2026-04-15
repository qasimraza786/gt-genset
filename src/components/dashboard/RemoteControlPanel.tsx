import { useState } from 'react';
import { Power, PlayCircle, StopCircle, Settings, TestTube, Shield, Volume2, RotateCcw, ArrowRightLeft, Lock, Unlock, AlertTriangle, CheckCircle2, Loader2, Radio } from 'lucide-react';
import { GensetUnit, DSE_CONTROL_KEYS, LEDStatus } from '@/data/gensets';
import { toast } from 'sonner';

interface RemoteControlPanelProps {
  unit: GensetUnit;
}

const LEDIndicator = ({ on, label, color }: { on: boolean; label: string; color: string }) => (
  <div className="flex items-center gap-2">
    <div className={`w-3 h-3 rounded-full border ${on ? `border-transparent shadow-sm` : 'border-border bg-muted/30'}`}
      style={on ? { backgroundColor: color, boxShadow: `0 0 8px ${color}60` } : {}} />
    <span className="text-[11px] text-muted-foreground">{label}</span>
  </div>
);

const RemoteControlPanel = ({ unit }: RemoteControlPanelProps) => {
  const [confirming, setConfirming] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const handleCommand = (cmdKey: string, label: string) => {
    if (confirming === cmdKey) {
      setSending(true);
      // Simulate Modbus write to register 4104 + 4105
      setTimeout(() => {
        setSending(false);
        setConfirming(null);
        toast.success(`Command sent: ${label}`, {
          description: `Register 4104 written for ${unit.id}. Awaiting controller ACK.`,
        });
      }, 1500);
    } else {
      setConfirming(cmdKey);
      setTimeout(() => setConfirming(null), 5000); // auto-cancel after 5s
    }
  };

  const modeButtons = [
    { key: 'STOP', icon: StopCircle, label: 'Stop', color: 'hsl(var(--destructive))', active: unit.controllerMode === 'Off' },
    { key: 'AUTO', icon: Settings, label: 'Auto', color: 'hsl(var(--primary))', active: unit.controllerMode === 'Auto' },
    { key: 'MANUAL', icon: Power, label: 'Manual', color: 'hsl(var(--warning))', active: unit.controllerMode === 'Manual' },
    { key: 'TEST_ON_LOAD', icon: TestTube, label: 'Test', color: 'hsl(var(--info))', active: unit.controllerMode === 'Test' },
  ];

  const engineControls = [
    { key: 'START_ENGINE', icon: PlayCircle, label: 'Start Engine', color: 'hsl(var(--primary))' },
    { key: 'MUTE_ALARM', icon: Volume2, label: 'Mute Alarm', color: 'hsl(var(--warning))' },
    { key: 'RESET_ALARMS', icon: RotateCcw, label: 'Reset Alarms', color: 'hsl(var(--info))' },
  ];

  const breakerControls = [
    { key: 'TRANSFER_GEN', icon: ArrowRightLeft, label: 'Transfer to Gen', color: 'hsl(var(--primary))' },
    { key: 'TRANSFER_MAINS', icon: ArrowRightLeft, label: 'Transfer to Mains', color: 'hsl(var(--info))' },
    { key: 'OPEN_GEN_BREAKER', icon: Unlock, label: 'Open Gen Breaker', color: 'hsl(var(--warning))' },
    { key: 'CLOSE_GEN_BREAKER', icon: Lock, label: 'Close Gen Breaker', color: 'hsl(var(--primary))' },
    { key: 'OPEN_MAINS_BREAKER', icon: Unlock, label: 'Open Mains Breaker', color: 'hsl(var(--warning))' },
    { key: 'CLOSE_MAINS_BREAKER', icon: Lock, label: 'Close Mains Breaker', color: 'hsl(var(--info))' },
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

      {/* LED Status Panel */}
      <div className="card-surface p-4">
        <div className="flex items-center gap-2 mb-3">
          <Radio size={14} className="text-primary" />
          <span className="text-[13px] font-medium text-foreground">Controller LED Status</span>
          <span className="text-[10px] text-muted-foreground ml-auto">DSE Page 190</span>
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

      {/* Mode Selection — DSE Register 4104 */}
      <div className="card-surface p-4">
        <div className="flex items-center gap-2 mb-3">
          <Shield size={14} className="text-primary" />
          <span className="text-[13px] font-medium text-foreground">Mode Control</span>
          <span className="text-[10px] text-muted-foreground ml-auto">Reg 4104 + FC16</span>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {modeButtons.map(btn => {
            const isConfirming = confirming === btn.key;
            return (
              <button key={btn.key}
                onClick={() => handleCommand(btn.key, DSE_CONTROL_KEYS[btn.key as keyof typeof DSE_CONTROL_KEYS].label)}
                disabled={sending}
                className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  btn.active
                    ? 'border-primary bg-primary/10'
                    : isConfirming
                    ? 'border-warning bg-warning/10 animate-pulse'
                    : 'border-border bg-card hover:border-foreground/20 hover:bg-secondary/30'
                }`}>
                {sending && isConfirming ? (
                  <Loader2 size={20} className="animate-spin" style={{ color: btn.color }} />
                ) : (
                  <btn.icon size={20} style={{ color: btn.active ? btn.color : 'hsl(var(--muted-foreground))' }} />
                )}
                <span className="text-[12px] font-medium text-foreground">{btn.label}</span>
                {isConfirming && !sending && (
                  <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-warning text-warning-foreground">
                    CONFIRM
                  </span>
                )}
                {btn.active && (
                  <span className="absolute top-1 right-1">
                    <CheckCircle2 size={12} style={{ color: btn.color }} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Engine & Alarm Controls */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card-surface p-4">
          <div className="text-[12px] font-semibold text-foreground mb-3">Engine & Alarm Controls</div>
          <div className="space-y-2">
            {engineControls.map(ctrl => {
              const isConfirming = confirming === ctrl.key;
              return (
                <button key={ctrl.key}
                  onClick={() => handleCommand(ctrl.key, ctrl.label)}
                  disabled={sending}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border transition-all ${
                    isConfirming ? 'border-warning bg-warning/10' : 'border-border bg-card hover:bg-secondary/30'
                  }`}>
                  {sending && isConfirming ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <ctrl.icon size={16} style={{ color: ctrl.color }} />
                  )}
                  <span className="text-[12px] font-medium text-foreground">{ctrl.label}</span>
                  {isConfirming && !sending && (
                    <span className="ml-auto px-2 py-0.5 rounded text-[9px] font-bold bg-warning text-warning-foreground">
                      CLICK TO CONFIRM
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Breaker Controls */}
        <div className="card-surface p-4">
          <div className="text-[12px] font-semibold text-foreground mb-3">Breaker & Transfer Controls</div>
          <div className="space-y-2">
            {breakerControls.map(ctrl => {
              const isConfirming = confirming === ctrl.key;
              return (
                <button key={ctrl.key}
                  onClick={() => handleCommand(ctrl.key, ctrl.label)}
                  disabled={sending}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border transition-all ${
                    isConfirming ? 'border-warning bg-warning/10' : 'border-border bg-card hover:bg-secondary/30'
                  }`}>
                  {sending && isConfirming ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <ctrl.icon size={16} style={{ color: ctrl.color }} />
                  )}
                  <span className="text-[12px] font-medium text-foreground">{ctrl.label}</span>
                  {isConfirming && !sending && (
                    <span className="ml-auto px-2 py-0.5 rounded text-[9px] font-bold bg-warning text-warning-foreground">
                      CONFIRM
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Safety Warning */}
      <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
        <AlertTriangle size={16} className="text-destructive mt-0.5 shrink-0" />
        <div>
          <div className="text-[12px] font-semibold text-destructive">Remote Control Safety Notice</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">
            All commands write to DSE Register 4104 with FC16. Both the System Control Key and its one's complement (inverse) 
            are written simultaneously. Ensure physical safety before sending remote commands. Two-click confirmation required.
          </div>
        </div>
      </div>
    </div>
  );
};

export default RemoteControlPanel;
