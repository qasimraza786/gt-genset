import { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import { Bell, AlertTriangle, CheckCircle2, Info, Filter, Search, XCircle, Clock, ChevronDown } from 'lucide-react';
import { alarms as alarmData, Alarm } from '@/data/gensets';

type SeverityFilter = 'All' | 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';

const extendedAlarms: (Alarm & { description: string; acknowledgedBy?: string })[] = [
  { id: 'a0', name: 'Overcurrent L2', unitId: 'GEN-101', severity: 'Critical', timestamp: '14:52 today', status: 'Active', description: 'Phase L2 current exceeded 320A threshold for >5s. Modbus reg 0x0142.' },
  { id: 'a1', name: 'Service due — overdue 42 hrs', unitId: 'GEN-309', severity: 'Medium', timestamp: '09:14 today', status: 'Active', description: 'Service interval exceeded. Run hours: 4992 / 5000. Schedule maintenance immediately.' },
  { id: 'a6', name: 'Oil pressure low', unitId: 'GEN-412', severity: 'High', timestamp: '11:30 today', status: 'Active', description: 'Oil pressure dropped below 3.5 bar minimum threshold. Current reading: 3.2 bar. Modbus reg 0x0500.' },
  { id: 'a7', name: 'Mains failure detected', unitId: 'GEN-204', severity: 'High', timestamp: '08:45 today', status: 'Active', description: 'Utility mains supply lost. All three phases below 180V. Auto-start sequence initiated.' },
  { id: 'a2', name: 'High coolant temp', unitId: 'GEN-101', severity: 'High', timestamp: '03:42 today', status: 'Cleared', description: 'Coolant temperature exceeded 95°C warning threshold. Peaked at 98°C before cooldown.', acknowledgedBy: 'Ahmed Khan' },
  { id: 'a3', name: 'Low fuel warning', unitId: 'GEN-412', severity: 'Low', timestamp: '22:17 yesterday', status: 'Cleared', description: 'Fuel level dropped below 30% threshold. Current: 28%. Refill scheduled.', acknowledgedBy: 'System' },
  { id: 'a8', name: 'Battery charger fault', unitId: 'GEN-309', severity: 'Medium', timestamp: '16:20 yesterday', status: 'Cleared', description: 'Battery charger output voltage below 24V. Alternator charging circuit issue.', acknowledgedBy: 'Bilal Raza' },
  { id: 'a4', name: 'Battery voltage low', unitId: 'GEN-204', severity: 'Info', timestamp: '18:30 yesterday', status: 'Info', description: 'Starting battery voltage at 24.1V, below optimal 25.5V threshold.' },
  { id: 'a5', name: 'Emergency stop test', unitId: 'GEN-309', severity: 'Info', timestamp: '14:00 yesterday', status: 'Info', description: 'Scheduled E-stop function test completed successfully. All circuits verified.' },
  { id: 'a9', name: 'Remote start command', unitId: 'GEN-101', severity: 'Info', timestamp: '12:15 yesterday', status: 'Info', description: 'Remote start initiated via SCADA. Engine started within 8 seconds.' },
];

const severityConfig: Record<string, { color: string; bg: string; icon: any }> = {
  Critical: { color: 'text-red-500', bg: 'bg-red-500/10', icon: XCircle },
  High: { color: 'text-orange-500', bg: 'bg-orange-500/10', icon: AlertTriangle },
  Medium: { color: 'text-amber-500', bg: 'bg-amber-500/10', icon: AlertTriangle },
  Low: { color: 'text-yellow-500', bg: 'bg-yellow-500/10', icon: Info },
  Info: { color: 'text-blue-400', bg: 'bg-blue-400/10', icon: Info },
};

const Alarms = () => {
  const [filter, setFilter] = useState<SeverityFilter>('All');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Cleared' | 'Info'>('All');

  const filtered = extendedAlarms
    .filter(a => filter === 'All' || a.severity === filter)
    .filter(a => statusFilter === 'All' || a.status === statusFilter)
    .filter(a => search === '' || a.name.toLowerCase().includes(search.toLowerCase()) || a.unitId.toLowerCase().includes(search.toLowerCase()));

  const counts = {
    active: extendedAlarms.filter(a => a.status === 'Active').length,
    critical: extendedAlarms.filter(a => a.severity === 'Critical').length,
    high: extendedAlarms.filter(a => a.severity === 'High').length,
    cleared: extendedAlarms.filter(a => a.status === 'Cleared').length,
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Alarms" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Bell size={22} className="text-primary" /> Alarm Management
              </h1>
              <p className="text-[12px] text-muted-foreground mt-1">Real-time alarm monitoring across all genset controllers</p>
            </div>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
              <div className="text-[11px] text-red-400 mb-1">Active Alarms</div>
              <div className="text-2xl font-bold text-red-500">{counts.active}</div>
            </div>
            <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4">
              <div className="text-[11px] text-red-400 mb-1">Critical</div>
              <div className="text-2xl font-bold text-red-500">{counts.critical}</div>
            </div>
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4">
              <div className="text-[11px] text-orange-400 mb-1">High Severity</div>
              <div className="text-2xl font-bold text-orange-500">{counts.high}</div>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
              <div className="text-[11px] text-emerald-400 mb-1">Cleared (24h)</div>
              <div className="text-2xl font-bold text-emerald-500">{counts.cleared}</div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative w-56">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="text" placeholder="Search alarms..." value={search} onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-secondary/50 border border-border text-[12px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/30" />
            </div>
            <div className="flex gap-2">
              {(['All', 'Active', 'Cleared', 'Info'] as const).map(s => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all border ${
                    statusFilter === s ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-muted-foreground border-border hover:border-foreground/20'
                  }`}>{s}</button>
              ))}
            </div>
            <div className="flex gap-2 ml-auto">
              {(['All', 'Critical', 'High', 'Medium', 'Low', 'Info'] as const).map(s => (
                <button key={s} onClick={() => setFilter(s)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all border ${
                    filter === s ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-muted-foreground border-border hover:border-foreground/20'
                  }`}>{s}</button>
              ))}
            </div>
          </div>

          {/* Alarm list */}
          <div className="space-y-2">
            {filtered.map(alarm => {
              const sev = severityConfig[alarm.severity];
              const SevIcon = sev.icon;
              return (
                <div key={alarm.id} className={`bg-card border border-border rounded-xl p-4 hover:border-foreground/10 transition-all ${alarm.status === 'Active' ? 'border-l-4 border-l-red-500' : ''}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${sev.bg}`}>
                        <SevIcon size={16} className={sev.color} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-semibold text-foreground">{alarm.name}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${sev.bg} ${sev.color}`}>{alarm.severity}</span>
                          {alarm.status === 'Active' && (
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 text-[10px] font-bold animate-pulse">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> ACTIVE
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-1">{alarm.description}</div>
                        <div className="flex items-center gap-4 mt-2 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock size={11} /> {alarm.timestamp}</span>
                          <span>Unit: <span className="text-foreground font-medium">{alarm.unitId}</span></span>
                          {alarm.acknowledgedBy && <span>Acknowledged: <span className="text-foreground">{alarm.acknowledgedBy}</span></span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {alarm.status === 'Active' && (
                        <button className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-medium hover:bg-primary/90 transition-colors">
                          Acknowledge
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="text-center py-12 text-[12px] text-muted-foreground">No alarms matching filters</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Alarms;
