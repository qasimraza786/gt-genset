import { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import { CalendarClock, Plus, Clock, Mail, FileText, Trash2, Edit, Play, Pause, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

const reportTypes = [
  'Runtime', 'Start/Stop', 'Load Profile', 'Utility Outage', 'SLA/Availability',
  'Fuel Consumption', 'Fuel Theft', 'Refueling', 'Power Quality', 'Energy Output',
  'Alarm', 'Engine Health', 'Battery Health', 'Service/Maintenance',
  'Cost Analysis', 'Operator Actions', 'Compliance',
];

const existingSchedules = [
  { id: 1, report: 'Runtime', scope: 'All gensets', freq: 'Weekly', time: 'Mon 07:00', recipients: 'ahmed@globaltracking.cd', format: 'PDF', lang: 'EN/FR', active: true },
  { id: 2, report: 'Fuel Consumption', scope: 'Kinshasa sites', freq: 'Daily', time: '06:00', recipients: 'ops@globaltracking.cd', format: 'Excel', lang: 'FR', active: true },
  { id: 3, report: 'Alarm', scope: 'All gensets', freq: 'Daily', time: '06:00', recipients: 'ahmed@globaltracking.cd, +243812345678', format: 'PDF', lang: 'EN', active: true },
  { id: 4, report: 'Cost Analysis', scope: 'All gensets', freq: 'Monthly', time: '1st 07:00', recipients: 'finance@globaltracking.cd', format: 'Excel', lang: 'EN', active: false },
];

const presetSchedules = [
  { label: '+ Monday 07:00 weekly exec summary', report: 'Runtime', freq: 'Weekly', time: 'Mon 07:00' },
  { label: '+ 1st of month financial report', report: 'Cost Analysis', freq: 'Monthly', time: '1st 07:00' },
  { label: '+ Daily 06:00 overnight alarms digest', report: 'Alarm', freq: 'Daily', time: '06:00' },
];

export default function AdminScheduledReports() {
  const [showCreate, setShowCreate] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ report: '', scope: 'all', freq: 'Weekly', time: 'Mon 07:00', recipients: '', format: 'PDF', lang: 'English' });

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Admin" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                <CalendarClock size={22} className="text-primary" /> Scheduled Reports
              </h1>
              <p className="text-[12px] text-muted-foreground mt-1">Automated delivery via email and WhatsApp</p>
            </div>
            <button onClick={() => { setShowCreate(true); setStep(1); }}
              className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90 transition-colors flex items-center gap-2">
              <Plus size={14} /> Create New Schedule
            </button>
          </div>

          {/* Quick-start presets */}
          <div className="flex flex-wrap gap-2">
            {presetSchedules.map(p => (
              <button key={p.label} onClick={() => { setShowCreate(true); setStep(1); setForm({ ...form, report: p.report, freq: p.freq, time: p.time }); }}
                className="px-3 py-2 rounded-lg bg-secondary/40 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground border border-border transition-colors">
                {p.label}
              </button>
            ))}
          </div>

          {/* Existing schedules */}
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-border bg-secondary/20">
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Report</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Scope</th>
                  <th className="text-center px-4 py-3 text-muted-foreground font-medium">Frequency</th>
                  <th className="text-center px-4 py-3 text-muted-foreground font-medium">Time</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium">Recipients</th>
                  <th className="text-center px-4 py-3 text-muted-foreground font-medium">Format</th>
                  <th className="text-center px-4 py-3 text-muted-foreground font-medium">Lang</th>
                  <th className="text-center px-4 py-3 text-muted-foreground font-medium">Status</th>
                  <th className="text-right px-4 py-3 text-muted-foreground font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {existingSchedules.map(s => (
                  <tr key={s.id} className="border-b border-border/30 hover:bg-secondary/10">
                    <td className="px-4 py-3 font-medium text-foreground">{s.report}</td>
                    <td className="px-4 py-3 text-muted-foreground">{s.scope}</td>
                    <td className="px-4 py-3 text-center text-foreground">{s.freq}</td>
                    <td className="px-4 py-3 text-center text-muted-foreground">{s.time}</td>
                    <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">{s.recipients}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="px-1.5 py-0.5 rounded bg-secondary text-[10px] font-medium text-foreground">{s.format}</span>
                    </td>
                    <td className="px-4 py-3 text-center text-muted-foreground">{s.lang}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${s.active ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                        {s.active ? 'Active' : 'Paused'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button className="text-muted-foreground hover:text-foreground"><Edit size={13} /></button>
                      <button className="text-muted-foreground hover:text-foreground">{s.active ? <Pause size={13} /> : <Play size={13} />}</button>
                      <button className="text-muted-foreground hover:text-destructive"><Trash2 size={13} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Create Schedule Wizard */}
          {showCreate && (
            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-semibold text-foreground">Create Schedule — Step {step} of 6</h3>
                <button onClick={() => setShowCreate(false)} className="text-muted-foreground hover:text-foreground text-[12px]">Cancel</button>
              </div>

              {/* Step indicators */}
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5, 6].map(s => (
                  <div key={s} className={`flex-1 h-1.5 rounded-full ${s <= step ? 'bg-primary' : 'bg-secondary'}`} />
                ))}
              </div>

              {step === 1 && (
                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-muted-foreground uppercase">Report Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {reportTypes.map(r => (
                      <button key={r} onClick={() => setForm({ ...form, report: r })}
                        className={`px-3 py-2.5 rounded-lg text-[12px] font-medium text-left transition-all ${form.report === r ? 'bg-primary/10 border-primary/30 text-primary border' : 'bg-secondary/30 text-foreground border border-border hover:border-foreground/20'}`}>
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-muted-foreground uppercase">Scope</label>
                  <div className="flex gap-3">
                    {['All gensets', 'By site', 'Custom selection'].map(s => (
                      <button key={s} onClick={() => setForm({ ...form, scope: s })}
                        className={`px-4 py-2.5 rounded-lg text-[12px] font-medium transition-all ${form.scope === s ? 'bg-primary/10 border-primary/30 text-primary border' : 'bg-secondary/30 text-foreground border border-border'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-muted-foreground uppercase">Frequency</label>
                  <div className="flex gap-3">
                    {['Daily', 'Weekly', 'Monthly', 'Event-triggered'].map(f => (
                      <button key={f} onClick={() => setForm({ ...form, freq: f })}
                        className={`px-4 py-2.5 rounded-lg text-[12px] font-medium transition-all ${form.freq === f ? 'bg-primary/10 border-primary/30 text-primary border' : 'bg-secondary/30 text-foreground border border-border'}`}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-muted-foreground uppercase">Delivery Time</label>
                  <input type="text" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })}
                    className="bg-secondary/30 border border-border rounded-lg px-3 py-2.5 text-[12px] text-foreground w-48 outline-none focus:border-primary/40" />
                </div>
              )}

              {step === 5 && (
                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-muted-foreground uppercase">Recipients (comma-separated emails or WhatsApp numbers)</label>
                  <input type="text" value={form.recipients} onChange={e => setForm({ ...form, recipients: e.target.value })}
                    placeholder="ahmed@company.cd, +243812345678"
                    className="bg-secondary/30 border border-border rounded-lg px-3 py-2.5 text-[12px] text-foreground w-full outline-none focus:border-primary/40" />
                  <div className="flex gap-3 mt-2">
                    {['PDF', 'Excel'].map(f => (
                      <button key={f} onClick={() => setForm({ ...form, format: f })}
                        className={`px-4 py-2 rounded-lg text-[12px] font-medium ${form.format === f ? 'bg-primary/10 border-primary/30 text-primary border' : 'bg-secondary/30 text-foreground border border-border'}`}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-muted-foreground uppercase">Language</label>
                  <div className="flex gap-3">
                    {['English', 'French', 'Both'].map(l => (
                      <button key={l} onClick={() => setForm({ ...form, lang: l })}
                        className={`px-4 py-2.5 rounded-lg text-[12px] font-medium ${form.lang === l ? 'bg-primary/10 border-primary/30 text-primary border' : 'bg-secondary/30 text-foreground border border-border'}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 p-4 bg-secondary/20 rounded-xl text-[12px] text-muted-foreground space-y-1">
                    <div><span className="font-medium text-foreground">Report:</span> {form.report}</div>
                    <div><span className="font-medium text-foreground">Scope:</span> {form.scope}</div>
                    <div><span className="font-medium text-foreground">Frequency:</span> {form.freq} at {form.time}</div>
                    <div><span className="font-medium text-foreground">Recipients:</span> {form.recipients || '—'}</div>
                    <div><span className="font-medium text-foreground">Format:</span> {form.format} · {form.lang}</div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1}
                  className="px-4 py-2 rounded-lg bg-secondary text-foreground text-[12px] font-medium border border-border disabled:opacity-30">
                  Back
                </button>
                {step < 6 ? (
                  <button onClick={() => setStep(step + 1)}
                    className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90">
                    Next
                  </button>
                ) : (
                  <button onClick={() => { toast.success('Schedule created (demo)'); setShowCreate(false); }}
                    className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90">
                    Create Schedule
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
