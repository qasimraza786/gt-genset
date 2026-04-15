import { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import CreateTaskModal, { teamRoster } from '@/components/maintenance/CreateTaskModal';
import TechnicianReportModal from '@/components/maintenance/TechnicianReportModal';
import ExpenseModule from '@/components/maintenance/ExpenseModule';
import { Wrench, Clock, AlertTriangle, CheckCircle2, Calendar, Plus, FileText, DollarSign, Users, ChevronRight, Package, ClipboardList } from 'lucide-react';
import { gensets } from '@/data/gensets';
import { toast } from 'sonner';

type TabType = 'schedule' | 'history' | 'parts' | 'expenses' | 'team';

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

const initialTasks: MaintenanceTask[] = [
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

const priorityIcon: Record<string, string> = { Critical: '🔴', High: '🟠', Medium: '🟡', Low: '🔵' };
const priorityColor: Record<string, string> = {
  Critical: 'bg-destructive/10 text-destructive',
  High: 'bg-warning/10 text-warning',
  Medium: 'bg-amber-500/10 text-amber-500',
  Low: 'bg-info/10 text-info',
};
const statusColor: Record<string, string> = {
  Overdue: 'bg-destructive text-destructive-foreground',
  'Due Soon': 'bg-warning text-warning-foreground',
  Scheduled: 'bg-info text-info-foreground',
  Completed: 'bg-emerald-500 text-primary-foreground',
};

const Maintenance = () => {
  const [tab, setTab] = useState<TabType>('schedule');
  const [tasks, setTasks] = useState(initialTasks);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [reportTarget, setReportTarget] = useState<MaintenanceTask | null>(null);

  const overdue = tasks.filter(t => t.status === 'Overdue').length;
  const dueSoon = tasks.filter(t => t.status === 'Due Soon').length;
  const scheduled = tasks.filter(t => t.status === 'Scheduled').length;

  const handleNewTask = (task: any) => {
    setTasks(prev => [task, ...prev]);
    toast.success(`Task "${task.task}" created`, { description: `Assigned to ${task.assignee} · Due ${task.dueDate}` });
  };

  const tabs: { key: TabType; label: string; icon: any; count?: number }[] = [
    { key: 'schedule', label: 'Active Tasks', icon: ClipboardList, count: tasks.length },
    { key: 'history', label: 'Completed', icon: CheckCircle2, count: completedTasks.length },
    { key: 'parts', label: 'Parts Inventory', icon: Package, count: partsInventory.length },
    { key: 'expenses', label: 'Expenses', icon: DollarSign },
    { key: 'team', label: 'Team', icon: Users, count: teamRoster.length },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Maintenance" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>

          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-1">
                <span>Fleet Manager</span>
                <ChevronRight size={10} className="text-muted-foreground/50" />
                <span className="text-foreground font-medium">Maintenance</span>
              </div>
              <h1 className="text-[22px] font-bold text-foreground flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Wrench size={18} className="text-primary" />
                </div>
                Maintenance Center
              </h1>
            </div>
            <button onClick={() => setShowCreateTask(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-[13px] font-semibold hover:bg-primary/90 transition-colors shadow-sm">
              <Plus size={15} /> New Task
            </button>
          </div>

          {/* KPI Summary */}
          <div className="grid grid-cols-5 gap-4">
            {[
              { label: 'Overdue', value: overdue, icon: AlertTriangle, color: 'text-destructive', bg: 'bg-destructive/10', border: overdue > 0 ? 'border-destructive/30' : 'border-border' },
              { label: 'Due Soon', value: dueSoon, icon: Clock, color: 'text-warning', bg: 'bg-warning/10', border: dueSoon > 0 ? 'border-warning/30' : 'border-border' },
              { label: 'Scheduled', value: scheduled, icon: Calendar, color: 'text-info', bg: 'bg-info/10', border: 'border-border' },
              { label: 'Completed', value: completedTasks.length, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-border' },
              { label: 'Total Units', value: gensets.length, icon: Wrench, color: 'text-primary', bg: 'bg-primary/10', border: 'border-border' },
            ].map(k => (
              <div key={k.label} className={`bg-card border ${k.border} rounded-xl p-4 flex items-center gap-3`}>
                <div className={`w-11 h-11 rounded-xl ${k.bg} flex items-center justify-center`}>
                  <k.icon size={20} className={k.color} />
                </div>
                <div>
                  <div className="text-[24px] font-bold text-foreground leading-none">{k.value}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{k.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Unit Health Strip */}
          <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'thin' }}>
            {gensets.map(g => (
              <div key={g.id} className={`flex-shrink-0 px-4 py-2.5 rounded-xl border bg-card flex items-center gap-3 ${
                g.hoursToService <= 0 ? 'border-destructive/40' : g.hoursToService < 100 ? 'border-warning/40' : 'border-border'
              }`}>
                <span className="text-[12px] font-bold text-foreground">{g.id}</span>
                <div className="text-[10px] text-muted-foreground leading-tight">
                  <div>{g.runHours.toLocaleString()} hrs</div>
                  <div className={`font-bold ${g.hoursToService <= 0 ? 'text-destructive' : g.hoursToService < 100 ? 'text-warning' : 'text-emerald-500'}`}>
                    {g.hoursToService <= 0 ? `${g.hoursToService} OVR` : `${g.hoursToService} rem`}
                  </div>
                </div>
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                  g.hoursToService <= 0 ? 'bg-destructive text-destructive-foreground' : g.hoursToService < 100 ? 'bg-warning text-warning-foreground' : 'bg-emerald-500/10 text-emerald-500'
                }`}>{g.hoursToService <= 0 ? 'OVERDUE' : g.hoursToService < 100 ? 'DUE' : 'OK'}</span>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 border-b border-border">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`flex items-center gap-2 px-4 py-3 text-[12px] font-semibold transition-all border-b-2 -mb-[1px] ${
                  tab === t.key ? 'text-primary border-primary' : 'text-muted-foreground border-transparent hover:text-foreground'
                }`}>
                <t.icon size={14} />
                {t.label}
                {t.count !== undefined && <span className="ml-1 text-[10px] opacity-60">({t.count})</span>}
              </button>
            ))}
          </div>

          {/* === ACTIVE TASKS === */}
          {tab === 'schedule' && (
            <div className="space-y-3">
              {tasks.map(task => (
                <div key={task.id} className={`bg-card border rounded-xl overflow-hidden transition-all hover:shadow-sm ${
                  task.status === 'Overdue' ? 'border-destructive/30 border-l-4 border-l-destructive' :
                  task.status === 'Due Soon' ? 'border-warning/30 border-l-4 border-l-warning' : 'border-border'
                }`}>
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <span className="text-[10px] font-mono text-muted-foreground bg-secondary/50 px-1.5 py-0.5 rounded">{task.id}</span>
                          <span className="text-[14px] font-bold text-foreground">{task.task}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${priorityColor[task.priority]}`}>
                            {priorityIcon[task.priority]} {task.priority}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusColor[task.status]}`}>{task.status}</span>
                        </div>
                        <p className="text-[12px] text-muted-foreground mb-3 leading-relaxed">{task.notes}</p>
                        <div className="flex items-center gap-5 text-[11px] text-muted-foreground flex-wrap">
                          <span className="flex items-center gap-1.5">
                            <Wrench size={11} className="text-primary" />
                            <span className="font-medium text-foreground">{task.unitId}</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Users size={11} />
                            {task.assignee}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Calendar size={11} />
                            {task.dueDate}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-secondary/50 text-[10px]">{task.type}</span>
                          <span className="text-[10px]">At {task.runHoursAt.toLocaleString()} hrs</span>
                        </div>
                      </div>
                      <button
                        onClick={() => setReportTarget(task)}
                        className="ml-4 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-info/10 text-info text-[11px] font-semibold hover:bg-info/20 transition-colors shrink-0"
                      >
                        <FileText size={13} /> Report
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* === COMPLETED === */}
          {tab === 'history' && (
            <div className="space-y-2">
              {completedTasks.map(task => (
                <div key={task.id} className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <CheckCircle2 size={16} className="text-emerald-500" />
                    <span className="text-[13px] font-bold text-foreground">{task.task}</span>
                    <span className="text-[11px] text-muted-foreground">— {task.unitId}</span>
                  </div>
                  <p className="text-[12px] text-muted-foreground mb-2">{task.notes}</p>
                  <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                    <span>Completed: <span className="text-foreground">{task.dueDate}</span></span>
                    <span>By: <span className="text-foreground">{task.assignee}</span></span>
                    <span>At: {task.runHoursAt.toLocaleString()} hrs</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* === PARTS === */}
          {tab === 'parts' && (
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/20">
                    <th className="text-left text-[11px] font-semibold text-muted-foreground p-3">Part</th>
                    <th className="text-left text-[11px] font-semibold text-muted-foreground p-3">Part No.</th>
                    <th className="text-center text-[11px] font-semibold text-muted-foreground p-3">In Stock</th>
                    <th className="text-center text-[11px] font-semibold text-muted-foreground p-3">Reorder</th>
                    <th className="text-left text-[11px] font-semibold text-muted-foreground p-3">Used By</th>
                    <th className="text-center text-[11px] font-semibold text-muted-foreground p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {partsInventory.map(p => (
                    <tr key={p.pn} className="border-b border-border/50 hover:bg-secondary/10 transition-colors">
                      <td className="text-[12px] text-foreground p-3 font-medium">{p.part}</td>
                      <td className="text-[12px] text-muted-foreground p-3 font-mono">{p.pn}</td>
                      <td className="text-center text-[13px] font-bold text-foreground p-3">{p.qty}</td>
                      <td className="text-center text-[12px] text-muted-foreground p-3">{p.reorder}</td>
                      <td className="text-[11px] text-muted-foreground p-3">{p.unit}</td>
                      <td className="text-center p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.qty === 0 ? 'bg-destructive/10 text-destructive' : p.qty <= p.reorder ? 'bg-warning/10 text-warning' : 'bg-emerald-500/10 text-emerald-500'
                        }`}>{p.qty === 0 ? 'OUT OF STOCK' : p.qty <= p.reorder ? 'LOW' : 'OK'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* === EXPENSES === */}
          {tab === 'expenses' && <ExpenseModule />}

          {/* === TEAM === */}
          {tab === 'team' && (
            <div className="grid grid-cols-3 gap-4">
              {teamRoster.map(t => {
                const assignedTasks = tasks.filter(tk => tk.assignee === t.name);
                const completedCount = completedTasks.filter(tk => tk.assignee === t.name).length;
                return (
                  <div key={t.id} className="bg-card border border-border rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-[16px] font-bold text-primary">
                        {t.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="text-[14px] font-bold text-foreground">{t.name}</div>
                        <div className="text-[11px] text-muted-foreground">{t.role}</div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-muted-foreground">Speciality</span>
                        <span className="text-foreground font-medium">{t.speciality}</span>
                      </div>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-muted-foreground">Active Tasks</span>
                        <span className="font-bold text-foreground">{assignedTasks.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-muted-foreground">Completed</span>
                        <span className="font-bold text-emerald-500">{completedCount}</span>
                      </div>
                    </div>
                    {assignedTasks.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-border space-y-1.5">
                        {assignedTasks.map(tk => (
                          <div key={tk.id} className="flex items-center gap-2 text-[11px]">
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              tk.status === 'Overdue' ? 'bg-destructive' : tk.status === 'Due Soon' ? 'bg-warning' : 'bg-info'
                            }`} />
                            <span className="text-muted-foreground truncate flex-1">{tk.task}</span>
                            <span className="text-foreground font-medium">{tk.unitId}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      <CreateTaskModal open={showCreateTask} onClose={() => setShowCreateTask(false)} onSave={handleNewTask} />
      {reportTarget && (
        <TechnicianReportModal
          open={!!reportTarget}
          onClose={() => setReportTarget(null)}
          taskId={reportTarget.id}
          taskName={reportTarget.task}
          unitId={reportTarget.unitId}
        />
      )}
    </div>
  );
};

export default Maintenance;
