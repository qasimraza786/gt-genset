import { useState } from 'react';
import { Calendar as CalendarWidget } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { format } from 'date-fns';
import { CalendarDays } from 'lucide-react';

export type DatePreset = 'today' | 'yesterday' | '7d' | 'this_month' | 'last_month' | 'custom' | 'day_shift' | 'night_shift' | 'last_night' | 'outage_only';

export interface DateRangeValue {
  preset: DatePreset;
  from: Date;
  to: Date;
  compare: boolean;
  outageOnly: boolean;
  shift: 'all' | 'day' | 'night';
}

const presets: { key: DatePreset; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: '7d', label: 'Last 7d' },
  { key: 'this_month', label: 'This Month' },
  { key: 'last_month', label: 'Last Month' },
  { key: 'custom', label: 'Custom' },
  { key: 'day_shift', label: 'Day Shift' },
  { key: 'night_shift', label: 'Night Shift' },
  { key: 'last_night', label: 'Last Night' },
  { key: 'outage_only', label: 'Outage Only' },
];

function getRange(preset: DatePreset): { from: Date; to: Date } {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  switch (preset) {
    case 'today': return { from: today, to: now };
    case 'yesterday': { const y = new Date(today); y.setDate(y.getDate() - 1); return { from: y, to: today }; }
    case '7d': { const d = new Date(today); d.setDate(d.getDate() - 7); return { from: d, to: now }; }
    case 'this_month': return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: now };
    case 'last_month': { const s = new Date(now.getFullYear(), now.getMonth() - 1, 1); const e = new Date(now.getFullYear(), now.getMonth(), 0); return { from: s, to: e }; }
    case 'day_shift': return { from: new Date(today.getTime() + 7 * 3600000), to: new Date(today.getTime() + 19 * 3600000) };
    case 'night_shift': { const y = new Date(today); y.setDate(y.getDate() - 1); return { from: new Date(y.getTime() + 19 * 3600000), to: new Date(today.getTime() + 7 * 3600000) }; }
    case 'last_night': { const y = new Date(today); y.setDate(y.getDate() - 1); return { from: new Date(y.getTime() + 19 * 3600000), to: new Date(today.getTime() + 7 * 3600000) }; }
    case 'outage_only': { const d = new Date(today); d.setDate(d.getDate() - 7); return { from: d, to: now }; }
    default: return { from: today, to: now };
  }
}

interface Props {
  value: DateRangeValue;
  onChange: (v: DateRangeValue) => void;
}

export default function DateRangePillBar({ value, onChange }: Props) {
  const [customFrom, setCustomFrom] = useState<Date | undefined>(value.from);
  const [customTo, setCustomTo] = useState<Date | undefined>(value.to);
  const [pickingField, setPickingField] = useState<'from' | 'to'>('from');

  const handlePreset = (preset: DatePreset) => {
    if (preset === 'custom') {
      onChange({ ...value, preset });
      return;
    }
    const { from, to } = getRange(preset);
    const shift = preset === 'day_shift' ? 'day' as const : preset === 'night_shift' || preset === 'last_night' ? 'night' as const : 'all' as const;
    const outageOnly = preset === 'outage_only';
    onChange({ preset, from, to, compare: value.compare, outageOnly, shift });
  };

  return (
    <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border pb-2 pt-3 px-1">
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
        {presets.map(p => (
          p.key === 'custom' ? (
            <Popover key={p.key}>
              <PopoverTrigger asChild>
                <button
                  className={`shrink-0 px-3.5 py-2 rounded-full text-[12px] font-medium transition-all whitespace-nowrap ${
                    value.preset === 'custom'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground border border-border'
                  }`}
                >
                  <CalendarDays size={13} className="inline mr-1.5 -mt-0.5" />
                  {value.preset === 'custom' && customFrom && customTo
                    ? `${format(customFrom, 'dd MMM')} – ${format(customTo, 'dd MMM')}`
                    : 'Custom'}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-3" align="start">
                <div className="flex gap-2 mb-2">
                  <button onClick={() => setPickingField('from')}
                    className={`flex-1 px-3 py-2 rounded-lg border text-[11px] ${pickingField === 'from' ? 'border-primary bg-primary/5 text-foreground' : 'border-border text-muted-foreground'}`}>
                    From: {customFrom ? format(customFrom, 'dd MMM yyyy') : '—'}
                  </button>
                  <button onClick={() => setPickingField('to')}
                    className={`flex-1 px-3 py-2 rounded-lg border text-[11px] ${pickingField === 'to' ? 'border-primary bg-primary/5 text-foreground' : 'border-border text-muted-foreground'}`}>
                    To: {customTo ? format(customTo, 'dd MMM yyyy') : '—'}
                  </button>
                </div>
                <CalendarWidget
                  mode="single"
                  selected={pickingField === 'from' ? customFrom : customTo}
                  onSelect={(d) => {
                    if (pickingField === 'from') { setCustomFrom(d); setPickingField('to'); }
                    else {
                      setCustomTo(d);
                      if (customFrom && d) {
                        onChange({ preset: 'custom', from: customFrom, to: d, compare: value.compare, outageOnly: value.outageOnly, shift: 'all' });
                      }
                    }
                  }}
                  className="p-3 pointer-events-auto"
                />
                <div className="text-[10px] text-muted-foreground mt-1">Max 90 days for raw · 12 months aggregated</div>
              </PopoverContent>
            </Popover>
          ) : (
            <button
              key={p.key}
              onClick={() => handlePreset(p.key)}
              className={`shrink-0 px-3.5 py-2 rounded-full text-[12px] font-medium transition-all whitespace-nowrap ${
                value.preset === p.key
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground border border-border'
              }`}
            >
              {p.label}
            </button>
          )
        ))}

        <div className="shrink-0 ml-auto flex items-center gap-2 pl-4 border-l border-border">
          <span className="text-[11px] text-muted-foreground whitespace-nowrap">Compare to previous</span>
          <Switch
            checked={value.compare}
            onCheckedChange={(c) => onChange({ ...value, compare: c })}
            className="scale-75"
          />
        </div>
      </div>
      <div className="text-[10px] text-muted-foreground mt-1 px-1">
        All times CAT (UTC+2) · Last refreshed 2 min ago
      </div>
    </div>
  );
}

export { getRange };
