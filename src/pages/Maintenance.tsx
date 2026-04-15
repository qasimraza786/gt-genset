import { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import { Wrench, Clock, AlertTriangle, CheckCircle2, Calendar, Filter, ChevronDown, Plus, Settings, Droplets, Zap, Thermometer } from 'lucide-react';
import { gensets } from '@/data/gensets';

type TabType = 'schedule' | 'history' | 'parts';

interface MaintenanceTask {
  id: string;
  unitId: string;
  task: string;
  type: 'Scheduled' | 'Corrective' | 'Predictive';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  dueDate: string;
  status: 'Overdue' | 'Due Soon' | 'Scheduled' | 'Completed';
  assignee: string;
  runHoursAt: number;
  notes: string;
}

const maintenanceTasks: MaintenanceTask[] = [
  { id: 'MT-001', unitId: 'GEN-309', task: 'Full Engine Service (5000hr)', type: 'Scheduled', priority: 'Critical', dueDate: '10 Apr 2026', status: 'Overdue', assignee: 'Bilal Raza', runHoursAt: 5000, notes: 'Oil change, filter replacement, valve adjustment, coolant flush. Overdue by 42 hours.' },
  { id: 'MT-002', unitId: 'GEN-101', task: 'Oil & Filter Change (3500hr)', type: 'Scheduled', priority: 'High', dueDate: '18 Apr 2026', status: 'Due Soon', assignee: 'Ahmed Khan', runHoursAt: 3500, notes: '74 hours remaining. Lube oil 15W-40, oil filter, fuel filter primary & secondary.' },
  { id: 'MT-003', unitId: 'GEN-412', task: 'Air Filter Replacement', type: 'Scheduled', priority: 'Medium', dueDate: '25 Apr 2026', status: 'Scheduled', assignee: 'Usman Ali', runHoursAt: 2000, notes: '116 hours remaining. Replace primary and secondary air cleaner elements.' },
  { id: 'MT-004', unitId: 'GEN-204', task: 'Battery Load Test', type: 'Predictive', priority: 'Medium', dueDate: '20 Apr 2026', status: 'Scheduled', assignee: 'Ahmed Khan', runHoursAt: 2500, notes: 'Battery voltage trending low at 26.8V. Perform full load test and replace if needed.' },
  { id: 'MT-005', unitId: 'GEN-101', task: 'Coolant System Inspection', type: 'Corrective', priority: 'High', dueDate: '14 Apr 2026', status: 'Due Soon', assignee: 'Bilal Raza', runHoursAt: 3426, notes: 'High coolant temp alarm triggered. Inspect thermostat, water pump, and radiator fins.' },
  { id: 'MT-006', unitId: 'GEN-309', task: 'Turbocharger Inspection', type: 'Scheduled', priority: 'High', dueDate: '10 Apr 2026', status: 'Overdue', assignee: 'Usman Ali', runHoursAt: 5000, notes: 'Check turbo bearings, boost pressure, and intercooler. Part of 5000hr major service.' },
];

const completedTasks: MaintenanceTask[] = [
  { id: 'MT-C01', unitId: 'GEN-101', task: 'Fuel Injector Calibration', type: 'Scheduled', priority: 'Medium', dueDate: '02 Apr 2026', status: 'Completed', assignee: 'Bilal Raza', runHoursAt: 3200, notes: 'All 6 injectors tested. Injector #3 replaced — spray pattern outside spec.' },
  { id: 'MT-C02', unitId: 'GEN-204', task: 'Alternator Bearing Check', type: 'Predictive', priority: 'Low', dueDate: '28 Mar 2026', status: 'Completed', assignee: 'Ahmed Khan', runHoursAt: 2000, notes: 'Vibration analysis within spec. Bearings lubricated. Next check at 2500hrs.' },
  { id: 'MT-C03', unitId: 'GEN-412', task: 'Coolant Flush & Refill', type: 'Scheduled', priority: 'Medium', dueDate: '20 Mar 2026', status: 'Completed', assignee: 'Usman Ali', runHoursAt: 1800, notes: 'Drained 18L, flushed system, refilled with OAT coolant. pH tested: 8.2.' },
];

const partsInventory = [
  { part: 'Lube Oil Filter (Cummins)', pn: 'LF-9009', qty: 8, reorder: 4, unit: 'GEN-101, GEN-412' },
  { part: 'Fuel Filter Primary', pn: 'FF-5052', qty: 6, reorder: 4, unit: 'All Units' },
  { part: 'Fuel Filter Secondary', pn: 'FS-1000', qty: 3, reorder: 4, unit: 'All Units' },
  { part: 'Air Cleaner Element', pn: 'AF-25550', qty: 2, reorder: 2, unit: 'GEN-412' },
  { part: 'Coolant (OAT) 20L', pn: 'CC-2036', qty: 4, reorder: 2, unit: 'All Units' },
  { part: 'V-Belt Set (Volvo)', pn: 'VB-TAD734', qty: 1, reorder: 2, unit: 'GEN-309' },
  { part: 'Battery 12V 200Ah', pn: 'BT-200HD', qty: 2, reorder: 2, unit: 'GEN-309' },
  { part: 'Turbo Repair Kit', pn: 'TK-HX35', qty: 0, reorder: 1, unit: 'GEN-101' },
];

const priorityColor: Record<string, string> = {
  Critical: 'bg-red-500/10 text-red-500',
  High: 'bg-orange-500/10 text-orange-500',
  Medium: 'bg-amber-500/10 text-amber-500',
  Low: 'bg-blue-400/10 text-blue-400',
};

const statusColor: Record<string, string> = {
  Overdue: 'bg-red-500 text-white',
  'Due Soon': 'bg-amber-500 text-white',
  Scheduled: 'bg-blue-500 text-white',
  Completed: 'bg-emerald-500 text-white',
};

const Maintenance = () => {
  const [tab, setTab] = useState<TabType>('schedule');

  const overdue = maintenanceTasks.filter(t => t.status === 'Overdue').length;
  const dueSoon = maintenanceTasks.filter(t => t.status === 'Due Soon').length;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Maintenance" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Wrench size={22} className="text-primary" /> Maintenance Manager
              </h1>
              <p className="text-[12px] text-muted-foreground mt-1">Service scheduling, parts tracking, and maintenance history</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90 transition-colors">
              <Plus size={14} /> New Task
            </button>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-4 gap-4">
            {gensets.map(g => (
              <div key={g.id} className={`bg-card border rounded-xl p-4 ${g.hoursToService <= 0 ? 'border-red-500/40' : g.hoursToService < 100 ? 'border-amber-500/40' : 'border-border'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[13px] font-semibold text-foreground">{g.id}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${g.hoursToService <= 0 ? 'bg-red-500 text-white' : g.hoursToService < 100 ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'}`}>
                    {g.hoursToService <= 0 ? 'OVERDUE' : g.hoursToService < 100 ? 'DUE SOON' : 'OK'}
                  </span>
                </div>
                <div className="text-[11px] text-muted-foreground">Run Hours: <span className="text-foreground font-medium">{g.runHours.toLocaleString()}</span></div>
                <div className="text-[11px] text-muted-foreground">Service at: <span className="text-foreground font-medium">{g.serviceIntervalHrs.toLocaleString()} hrs</span></div>
                <div className="text-[11px] text-muted-foreground">Remaining: <span className={`font-bold ${g.hoursToService <= 0 ? 'text-red-500' : g.hoursToService < 100 ? 'text-amber-500' : 'text-emerald-500'}`}>{g.hoursToService} hrs</span></div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-border pb-0">
            {([
              { key: 'schedule' as TabType, label: 'Upcoming Tasks', count: maintenanceTasks.length },
              { key: 'history' as TabType, label: 'Completed', count: completedTasks.length },
              { key: 'parts' as TabType, label: 'Parts Inventory', count: partsInventory.length },
            ]).map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`px-4 py-2.5 text-[12px] font-semibold transition-all border-b-2 -mb-[1px] ${
                  tab === t.key ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'
                }`}>
                {t.label} <span className="ml-1 text-[10px] opacity-60">({t.count})</span>
              </button>
            ))}
          </div>

          {/* Content */}
          {tab === 'schedule' && (
            <div className="space-y-2">
              {maintenanceTasks.map(task => (
                <div key={task.id} className={`bg-card border border-border rounded-xl p-4 ${task.status === 'Overdue' ? 'border-l-4 border-l-red-500' : task.status === 'Due Soon' ? 'border-l-4 border-l-amber-500' : ''}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[13px] font-semibold text-foreground">{task.task}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${priorityColor[task.priority]}`}>{task.priority}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusColor[task.status]}`}>{task.status}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-1">{task.notes}</div>
                      <div className="flex items-center gap-4 mt-2 text-[11px] text-muted-foreground">
                        <span>Unit: <span className="text-foreground font-medium">{task.unitId}</span></span>
                        <span>Type: <span className="text-foreground">{task.type}</span></span>
                        <span className="flex items-center gap-1"><Calendar size={11} /> Due: {task.dueDate}</span>
                        <span>Assignee: <span className="text-foreground">{task.assignee}</span></span>
                        <span>At: {task.runHoursAt.toLocaleString()} hrs</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-2">
              {completedTasks.map(task => (
                <div key={task.id} className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    <span className="text-[13px] font-semibold text-foreground">{task.task}</span>
                    <span className="text-[11px] text-muted-foreground">— {task.unitId}</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1">{task.notes}</div>
                  <div className="flex items-center gap-4 mt-2 text-[11px] text-muted-foreground">
                    <span>Completed: {task.dueDate}</span>
                    <span>By: {task.assignee}</span>
                    <span>At: {task.runHoursAt.toLocaleString()} hrs</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'parts' && (
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    <th className="text-left text-[11px] font-semibold text-muted-foreground p-3">Part</th>
                    <th className="text-left text-[11px] font-semibold text-muted-foreground p-3">Part No.</th>
                    <th className="text-center text-[11px] font-semibold text-muted-foreground p-3">In Stock</th>
                    <th className="text-center text-[11px] font-semibold text-muted-foreground p-3">Reorder Level</th>
                    <th className="text-left text-[11px] font-semibold text-muted-foreground p-3">Used By</th>
                    <th className="text-center text-[11px] font-semibold text-muted-foreground p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {partsInventory.map(p => (
                    <tr key={p.pn} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                      <td className="text-[12px] text-foreground p-3 font-medium">{p.part}</td>
                      <td className="text-[12px] text-muted-foreground p-3 font-mono">{p.pn}</td>
                      <td className="text-center text-[12px] font-semibold text-foreground p-3">{p.qty}</td>
                      <td className="text-center text-[12px] text-muted-foreground p-3">{p.reorder}</td>
                      <td className="text-[11px] text-muted-foreground p-3">{p.unit}</td>
                      <td className="text-center p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.qty === 0 ? 'bg-red-500/10 text-red-500' : p.qty <= p.reorder ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'
                        }`}>{p.qty === 0 ? 'OUT OF STOCK' : p.qty <= p.reorder ? 'LOW' : 'OK'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Maintenance;
