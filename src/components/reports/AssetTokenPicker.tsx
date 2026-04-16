import { useState, useMemo } from 'react';
import { gensets, type GensetUnit } from '@/data/gensets';
import { X, Plus, Star, Search } from 'lucide-react';
import { toast } from 'sonner';

const PALETTE = [
  'hsl(160, 90%, 35%)', 'hsl(210, 80%, 50%)', 'hsl(36, 90%, 55%)',
  'hsl(252, 60%, 60%)', 'hsl(0, 84%, 60%)', 'hsl(180, 70%, 40%)',
];

interface Props {
  selected: GensetUnit[];
  onChange: (units: GensetUnit[]) => void;
  max?: number;
}

export default function AssetTokenPicker({ selected, onChange, max = 6 }: Props) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return gensets.filter(g =>
      !selected.find(s => s.id === g.id) && (
        g.id.toLowerCase().includes(q) ||
        g.site.toLowerCase().includes(q) ||
        g.controller.toLowerCase().includes(q) ||
        g.controllerModel.toLowerCase().includes(q) ||
        String(g.powerKVA).includes(q) ||
        String(g.tankCapacity).includes(q)
      )
    ).slice(0, 8);
  }, [query, selected]);

  const add = (g: GensetUnit) => {
    if (selected.length >= max) {
      toast.warning(`Maximum ${max} gensets allowed`);
      return;
    }
    onChange([...selected, g]);
    setQuery('');
  };

  const remove = (id: string) => onChange(selected.filter(s => s.id !== id));

  const addBySite = (site: string) => {
    const siteUnits = gensets.filter(g => g.site === site && !selected.find(s => s.id === g.id));
    const available = max - selected.length;
    if (available <= 0) { toast.warning(`Maximum ${max} gensets`); return; }
    onChange([...selected, ...siteUnits.slice(0, available)]);
  };

  const addByController = (ctrl: string) => {
    const units = gensets.filter(g => g.controller === ctrl && !selected.find(s => s.id === g.id));
    const available = max - selected.length;
    if (available <= 0) { toast.warning(`Maximum ${max} gensets`); return; }
    onChange([...selected, ...units.slice(0, available)]);
  };

  const sites = [...new Set(gensets.map(g => g.site))];
  const controllers = [...new Set(gensets.map(g => g.controller))];

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          placeholder="Add gensets to compare… (ID, site, controller, kVA)"
          className="w-full bg-secondary/30 border border-border rounded-xl pl-9 pr-4 py-2.5 text-[13px] text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary/40 transition-all"
        />
        {focused && results.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1 bg-card border border-border rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto">
            {results.map(g => (
              <button key={g.id} onMouseDown={() => add(g)}
                className="w-full flex items-center justify-between px-4 py-2.5 text-[12px] hover:bg-secondary/50 transition-colors">
                <span className="font-medium text-foreground">{g.id}</span>
                <span className="text-muted-foreground">{g.site} · {g.controller} · {g.ratedKW}kW</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map((g, i) => (
            <span key={g.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium text-white"
              style={{ backgroundColor: PALETTE[i % PALETTE.length] }}>
              {g.id}
              <button onClick={() => remove(g.id)} className="hover:opacity-70"><X size={12} /></button>
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {sites.slice(0, 3).map(s => (
          <button key={s} onClick={() => addBySite(s)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-secondary/40 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground border border-border transition-colors">
            <Plus size={11} /> All at {s.split(' ')[0]}
          </button>
        ))}
        {controllers.map(c => (
          <button key={c} onClick={() => addByController(c)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-secondary/40 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground border border-border transition-colors">
            <Plus size={11} /> All {c}
          </button>
        ))}
        <button className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-secondary/40 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground border border-border transition-colors">
          <Star size={11} /> My Favorites
        </button>
      </div>
    </div>
  );
}

export { PALETTE };
