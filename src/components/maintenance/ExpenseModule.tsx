import { useState } from 'react';
import { DollarSign, Plus, Receipt, TrendingUp, Filter, CheckCircle2, Clock, AlertTriangle, X, Upload } from 'lucide-react';
import { toast } from 'sonner';

interface Expense {
  id: string;
  date: string;
  unitId: string;
  category: 'Parts' | 'Labor' | 'Transport' | 'Fuel' | 'External Service' | 'Other';
  description: string;
  amount: number;
  currency: string;
  receipt: boolean;
  status: 'Pending' | 'Approved' | 'Rejected';
  submittedBy: string;
  taskId?: string;
}

const sampleExpenses: Expense[] = [
  { id: 'EXP-001', date: '14 Apr 2026', unitId: 'GEN-309', category: 'Parts', description: 'Turbo Repair Kit TK-HX35', amount: 185000, currency: 'CDF', receipt: true, status: 'Pending', submittedBy: 'Usman Ali', taskId: 'MT-006' },
  { id: 'EXP-002', date: '12 Apr 2026', unitId: 'GEN-101', category: 'Parts', description: 'Lube Oil 15W-40 (15L) + Oil Filter LF-9009', amount: 92000, currency: 'CDF', receipt: true, status: 'Approved', submittedBy: 'Bilal Raza', taskId: 'MT-002' },
  { id: 'EXP-003', date: '11 Apr 2026', unitId: 'GEN-412', category: 'Labor', description: 'Overtime — Air filter replacement (weekend call)', amount: 35000, currency: 'CDF', receipt: false, status: 'Approved', submittedBy: 'Usman Ali', taskId: 'MT-003' },
  { id: 'EXP-004', date: '10 Apr 2026', unitId: 'GEN-309', category: 'Transport', description: 'Crane hire for turbo removal', amount: 120000, currency: 'CDF', receipt: true, status: 'Pending', submittedBy: 'Bilal Raza' },
  { id: 'EXP-005', date: '08 Apr 2026', unitId: 'GEN-204', category: 'Parts', description: 'Battery 12V 200Ah × 2', amount: 145000, currency: 'CDF', receipt: true, status: 'Approved', submittedBy: 'Ahmed Khan', taskId: 'MT-004' },
  { id: 'EXP-006', date: '06 Apr 2026', unitId: 'GEN-101', category: 'External Service', description: 'Injector calibration lab (6 injectors)', amount: 210000, currency: 'CDF', receipt: true, status: 'Approved', submittedBy: 'Bilal Raza' },
  { id: 'EXP-007', date: '04 Apr 2026', unitId: 'GEN-309', category: 'Fuel', description: 'Generator fuel for testing after repair', amount: 48000, currency: 'CDF', receipt: false, status: 'Rejected', submittedBy: 'Hassan Malik' },
];

const categoryIcons: Record<string, string> = {
  Parts: '🔧', Labor: '👷', Transport: '🚛', Fuel: '⛽', 'External Service': '🏭', Other: '📦',
};

const statusStyles: Record<string, string> = {
  Pending: 'bg-warning/10 text-warning',
  Approved: 'bg-emerald-500/10 text-emerald-500',
  Rejected: 'bg-destructive/10 text-destructive',
};

const formatCDF = (n: number) => {
  if (n >= 1_000_000) return `CDF ${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `CDF ${(n / 1_000).toFixed(0)}K`;
  return `CDF ${n}`;
};

const ExpenseModule = () => {
  const [expenses, setExpenses] = useState(sampleExpenses);
  const [showAdd, setShowAdd] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('All');

  // New expense form
  const [newUnitId, setNewUnitId] = useState('');
  const [newCategory, setNewCategory] = useState<Expense['category']>('Parts');
  const [newDescription, setNewDescription] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newSubmittedBy, setNewSubmittedBy] = useState('');

  const totalSpend = expenses.filter(e => e.status === 'Approved').reduce((s, e) => s + e.amount, 0);
  const pendingTotal = expenses.filter(e => e.status === 'Pending').reduce((s, e) => s + e.amount, 0);
  const thisMonthSpend = expenses.filter(e => e.status === 'Approved').reduce((s, e) => s + e.amount, 0);
  const avgPerUnit = Math.round(totalSpend / 5);

  const filtered = filterStatus === 'All' ? expenses : expenses.filter(e => e.status === filterStatus);

  const handleApprove = (id: string) => {
    setExpenses(prev => prev.map(e => e.id === id ? { ...e, status: 'Approved' as const } : e));
    toast.success('Expense approved');
  };
  const handleReject = (id: string) => {
    setExpenses(prev => prev.map(e => e.id === id ? { ...e, status: 'Rejected' as const } : e));
    toast.info('Expense rejected');
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const newExp: Expense = {
      id: `EXP-${Date.now().toString(36).toUpperCase()}`,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      unitId: newUnitId,
      category: newCategory,
      description: newDescription,
      amount: Number(newAmount),
      currency: 'CDF',
      receipt: false,
      status: 'Pending',
      submittedBy: newSubmittedBy,
    };
    setExpenses(prev => [newExp, ...prev]);
    setShowAdd(false);
    setNewDescription(''); setNewAmount(''); setNewUnitId(''); setNewSubmittedBy('');
    toast.success('Expense submitted for approval');
  };

  const inputCls = "w-full px-3 py-2.5 rounded-xl bg-secondary/50 border border-border text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all";
  const labelCls = "text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block";

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Approved Spend', value: formatCDF(totalSpend), icon: DollarSign, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Pending Approval', value: formatCDF(pendingTotal), icon: Clock, color: 'text-warning', bg: 'bg-warning/10' },
          { label: 'This Month', value: formatCDF(thisMonthSpend), icon: TrendingUp, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Avg / Unit', value: formatCDF(avgPerUnit), icon: Receipt, color: 'text-info', bg: 'bg-info/10' },
        ].map(k => (
          <div key={k.label} className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${k.bg} flex items-center justify-center`}>
                <k.icon size={18} className={k.color} />
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">{k.label}</div>
                <div className="text-[18px] font-bold text-foreground">{k.value}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {['All', 'Pending', 'Approved', 'Rejected'].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all ${
                filterStatus === s ? 'bg-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground hover:bg-secondary'
              }`}>
              {s}
            </button>
          ))}
        </div>
        <button onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-[12px] font-semibold hover:bg-primary/90 transition-colors">
          <Plus size={14} /> Add Expense
        </button>
      </div>

      {/* Add Expense Form */}
      {showAdd && (
        <form onSubmit={handleAddExpense} className="bg-card border border-primary/20 rounded-xl p-5 space-y-3 animate-in slide-in-from-top-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[14px] font-semibold text-foreground">New Expense</span>
            <button type="button" onClick={() => setShowAdd(false)} className="p-1.5 rounded-lg hover:bg-secondary/50">
              <X size={14} className="text-muted-foreground" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Unit</label>
              <input value={newUnitId} onChange={e => setNewUnitId(e.target.value)} required placeholder="GEN-101" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <select value={newCategory} onChange={e => setNewCategory(e.target.value as Expense['category'])} className={inputCls}>
                <option>Parts</option><option>Labor</option><option>Transport</option><option>Fuel</option><option>External Service</option><option>Other</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Submitted By</label>
              <input value={newSubmittedBy} onChange={e => setNewSubmittedBy(e.target.value)} required placeholder="Ahmed Khan" className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className={labelCls}>Description</label>
              <input value={newDescription} onChange={e => setNewDescription(e.target.value)} required placeholder="e.g. Oil Filter LF-9009 × 2" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Amount (CDF)</label>
              <input type="number" value={newAmount} onChange={e => setNewAmount(e.target.value)} required placeholder="92000" className={inputCls} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl text-[12px] text-muted-foreground hover:bg-secondary/50">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-[12px] font-semibold hover:bg-primary/90">Submit</button>
          </div>
        </form>
      )}

      {/* Expense List */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/20">
              <th className="text-left text-[11px] font-semibold text-muted-foreground p-3">Date</th>
              <th className="text-left text-[11px] font-semibold text-muted-foreground p-3">Unit</th>
              <th className="text-left text-[11px] font-semibold text-muted-foreground p-3">Category</th>
              <th className="text-left text-[11px] font-semibold text-muted-foreground p-3">Description</th>
              <th className="text-right text-[11px] font-semibold text-muted-foreground p-3">Amount</th>
              <th className="text-center text-[11px] font-semibold text-muted-foreground p-3">Receipt</th>
              <th className="text-left text-[11px] font-semibold text-muted-foreground p-3">By</th>
              <th className="text-center text-[11px] font-semibold text-muted-foreground p-3">Status</th>
              <th className="text-center text-[11px] font-semibold text-muted-foreground p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(exp => (
              <tr key={exp.id} className="border-b border-border/50 hover:bg-secondary/10 transition-colors">
                <td className="text-[12px] text-muted-foreground p-3">{exp.date}</td>
                <td className="text-[12px] font-medium text-foreground p-3">{exp.unitId}</td>
                <td className="text-[12px] text-foreground p-3">
                  <span className="flex items-center gap-1.5">
                    <span>{categoryIcons[exp.category]}</span> {exp.category}
                  </span>
                </td>
                <td className="text-[12px] text-foreground p-3 max-w-[200px] truncate">{exp.description}</td>
                <td className="text-[12px] font-bold text-foreground p-3 text-right font-mono">{exp.amount.toLocaleString()} CDF</td>
                <td className="text-center p-3">
                  {exp.receipt ? <Receipt size={14} className="text-primary mx-auto" /> : <span className="text-[10px] text-muted-foreground">—</span>}
                </td>
                <td className="text-[11px] text-muted-foreground p-3">{exp.submittedBy}</td>
                <td className="text-center p-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusStyles[exp.status]}`}>{exp.status}</span>
                </td>
                <td className="text-center p-3">
                  {exp.status === 'Pending' && (
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => handleApprove(exp.id)} className="p-1.5 rounded-lg hover:bg-emerald-500/10 text-emerald-500 transition-colors" title="Approve">
                        <CheckCircle2 size={14} />
                      </button>
                      <button onClick={() => handleReject(exp.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive transition-colors" title="Reject">
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex items-center justify-between px-4 py-3 bg-secondary/10 border-t border-border">
          <span className="text-[11px] text-muted-foreground">Showing {filtered.length} expenses</span>
          <span className="text-[13px] font-bold text-foreground">
            Total: {filtered.reduce((s, e) => s + e.amount, 0).toLocaleString()} CDF
          </span>
        </div>
      </div>
    </div>
  );
};

export default ExpenseModule;
