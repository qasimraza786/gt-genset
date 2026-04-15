import { useState, useRef } from 'react';
import { X, Upload, Camera, FileText, Image, Trash2, Send, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface UploadedFile {
  id: string;
  name: string;
  type: 'photo' | 'document';
  size: string;
  preview?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  taskId: string;
  taskName: string;
  unitId: string;
}

const TechnicianReportModal = ({ open, onClose, taskId, taskName, unitId }: Props) => {
  const [reportNotes, setReportNotes] = useState('');
  const [workDone, setWorkDone] = useState('');
  const [partsUsed, setPartsUsed] = useState('');
  const [laborHours, setLaborHours] = useState('');
  const [status, setStatus] = useState<'completed' | 'in-progress' | 'needs-parts'>('completed');
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'document') => {
    const selected = e.target.files;
    if (!selected) return;
    const newFiles: UploadedFile[] = Array.from(selected).map(f => ({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: f.name,
      type,
      size: f.size > 1024 * 1024 ? `${(f.size / (1024 * 1024)).toFixed(1)} MB` : `${(f.size / 1024).toFixed(0)} KB`,
      preview: type === 'photo' ? URL.createObjectURL(f) : undefined,
    }));
    setFiles(prev => [...prev, ...newFiles]);
    e.target.value = '';
  };

  const removeFile = (id: string) => setFiles(prev => prev.filter(f => f.id !== id));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Report submitted for ${taskId}`, {
      description: `${taskName} — ${status === 'completed' ? 'Marked complete' : status === 'in-progress' ? 'Still in progress' : 'Needs parts'}`,
    });
    onClose();
    setReportNotes(''); setWorkDone(''); setPartsUsed(''); setLaborHours(''); setFiles([]);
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
            <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
              <FileText size={20} className="text-info" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-foreground">Technician Report</h2>
              <p className="text-[11px] text-muted-foreground">{taskId} · {unitId} · {taskName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-secondary/60 transition-colors">
            <X size={18} className="text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Status */}
          <div>
            <label className={labelCls}>Work Status</label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { key: 'completed' as const, label: 'Completed', icon: CheckCircle2, color: 'text-emerald-500 border-emerald-500/40 bg-emerald-500/5' },
                { key: 'in-progress' as const, label: 'In Progress', icon: Send, color: 'text-info border-info/40 bg-info/5' },
                { key: 'needs-parts' as const, label: 'Needs Parts', icon: FileText, color: 'text-warning border-warning/40 bg-warning/5' },
              ]).map(s => (
                <button type="button" key={s.key} onClick={() => setStatus(s.key)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-[11px] font-semibold transition-all ${
                    status === s.key ? s.color : 'border-border text-muted-foreground hover:bg-secondary/30'
                  }`}>
                  <s.icon size={16} />
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Work Done */}
          <div>
            <label className={labelCls}>Work Performed *</label>
            <textarea value={workDone} onChange={e => setWorkDone(e.target.value)} rows={3} required
              placeholder="Describe what was done — e.g. replaced oil filter, drained 12L used oil, refilled with 15W-40..."
              className={inputCls + " resize-none"} />
          </div>

          {/* Parts Used */}
          <div>
            <label className={labelCls}>Parts Used</label>
            <textarea value={partsUsed} onChange={e => setPartsUsed(e.target.value)} rows={2}
              placeholder="e.g. 1× Oil Filter LF-9009, 2× Fuel Filter FF-5052, 15L Lube Oil 15W-40"
              className={inputCls + " resize-none"} />
          </div>

          {/* Labor hours */}
          <div>
            <label className={labelCls}>Labor Hours</label>
            <input type="number" step="0.5" value={laborHours} onChange={e => setLaborHours(e.target.value)} placeholder="e.g. 2.5" className={inputCls} />
          </div>

          {/* Additional Notes */}
          <div>
            <label className={labelCls}>Additional Notes</label>
            <textarea value={reportNotes} onChange={e => setReportNotes(e.target.value)} rows={2}
              placeholder="Safety observations, follow-up needed, recommendations..."
              className={inputCls + " resize-none"} />
          </div>

          {/* File Uploads */}
          <div>
            <label className={labelCls}>Photos & Documents</label>
            <div className="flex gap-2 mb-3">
              <button type="button" onClick={() => photoInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-primary/40 text-[12px] font-medium text-primary hover:bg-primary/5 transition-colors">
                <Camera size={14} /> Add Photo
              </button>
              <button type="button" onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-info/40 text-[12px] font-medium text-info hover:bg-info/5 transition-colors">
                <Upload size={14} /> Upload Doc
              </button>
              <input ref={photoInputRef} type="file" accept="image/*" multiple hidden onChange={e => handleFileSelect(e, 'photo')} />
              <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx,.xlsx,.csv" multiple hidden onChange={e => handleFileSelect(e, 'document')} />
            </div>

            {files.length > 0 && (
              <div className="space-y-2">
                {files.map(f => (
                  <div key={f.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-secondary/30 border border-border">
                    {f.preview ? (
                      <img src={f.preview} alt={f.name} className="w-10 h-10 rounded-lg object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-info/10 flex items-center justify-center">
                        <FileText size={16} className="text-info" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] font-medium text-foreground truncate">{f.name}</div>
                      <div className="text-[10px] text-muted-foreground">{f.size}</div>
                    </div>
                    <button type="button" onClick={() => removeFile(f.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl text-[13px] font-medium text-muted-foreground hover:bg-secondary/60 transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-[13px] font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2">
              <Send size={14} /> Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TechnicianReportModal;
