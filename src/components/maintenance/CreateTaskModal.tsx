import { useState } from 'react';
import { X, Plus, Calendar, User, Wrench, AlertTriangle } from 'lucide-react';
import { gensets } from '@/data/gensets';

export interface NewTask {
  id: string;
  unitId: string;
  task: string;
  type: 'Scheduled' | 'Corrective' | 'Predictive';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  dueDate: string;
  status: 'Scheduled';
  assignee: string;
  runHoursAt: number;
  notes: string;
}

export const teamRoster = [
  { id: 'T-01', name: 'Ahmed Khan', role: 'Lead Technician', speciality: 'Electrical' },
  { id: 'T-02', name: 'Bilal Raza', role: 'Senior Technician', speciality: 'Engine & Mechanical' },
  { id: 'T-03', name: 'Usman Ali', role: 'Technician', speciality: 'Fuel Systems' },
  { id: 'T-04', name: 'Hassan Malik', role: 'Junior Technician', speciality: 'General' },
  { id: 'T-05', name: 'Farhan Iqbal', role: 'Technician', speciality: 'Cooling & HVAC' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (task: NewTask) => void;
}

const CreateTaskModal = ({ open, onClose, onSave }: Props) => {
  const [unitId, setUnitId] = useState(gensets[0]?.id || '');
  const [task, setTask] = useState('');
  const [type, setType] = useState<NewTask['type']>('Scheduled');
  const [priority, setPriority] = useState<NewTask['priority']>('Medium');
  const [dueDate, setDueDate] = useState('');
  const [assignee, setAssignee] = useState(teamRoster[0].name);
  const [runHoursAt, setRunHoursAt] = useState('');
  const [notes, setNotes] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTask: NewTask = {
      id: `MT-${Date.now().toString(36).toUpperCase()}`,
      unitId,
      task,
      type,
      priority,
      dueDate: new Date(dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Scheduled',
      assignee,
      runHoursAt: Number(runHoursAt) || 0,
      notes,
    };
    onSave(newTask);
    onClose();
    // Reset
    setTask(''); setNotes(''); setDueDate(''); setRunHoursAt('');
  };

  const inputCls = "w-full px-3 py-2.5 rounded-xl bg-secondary/50 border border-border text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all";
  const labelCls = "text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto m-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Plus size={20} className="text-primary" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-foreground">Create Task</h2>
              <p className="text-[11px] text-muted-foreground">Assign maintenance work to a technician</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-secondary/60 transition-colors">
            <X size={18} className="text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Task name */}
          <div>
            <label className={labelCls}>Task Title *</label>
            <input value={task} onChange={e => setTask(e.target.value)} required placeholder="e.g. Oil & Filter Change (3500hr)" className={inputCls} />
          </div>

          {/* Unit + Assignee */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Genset Unit *</label>
              <select value={unitId} onChange={e => setUnitId(e.target.value)} className={inputCls}>
                {gensets.map(g => (
                  <option key={g.id} value={g.id}>{g.id} — {g.site}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Assign To *</label>
              <select value={assignee} onChange={e => setAssignee(e.target.value)} className={inputCls}>
                {teamRoster.map(t => (
                  <option key={t.id} value={t.name}>{t.name} ({t.speciality})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Type + Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Type</label>
              <select value={type} onChange={e => setType(e.target.value as NewTask['type'])} className={inputCls}>
                <option value="Scheduled">Scheduled</option>
                <option value="Corrective">Corrective</option>
                <option value="Predictive">Predictive</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value as NewTask['priority'])} className={inputCls}>
                <option value="Critical">🔴 Critical</option>
                <option value="High">🟠 High</option>
                <option value="Medium">🟡 Medium</option>
                <option value="Low">🔵 Low</option>
              </select>
            </div>
          </div>

          {/* Due date + Run hours */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Due Date *</label>
              <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>At Run Hours</label>
              <input type="number" value={runHoursAt} onChange={e => setRunHoursAt(e.target.value)} placeholder="e.g. 3500" className={inputCls} />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className={labelCls}>Notes / Instructions</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Describe the work to be done, parts needed, safety notes..." className={inputCls + " resize-none"} />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl text-[13px] font-medium text-muted-foreground hover:bg-secondary/60 transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-[13px] font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2">
              <Plus size={14} /> Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;
