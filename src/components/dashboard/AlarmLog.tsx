import { alarms } from '@/data/gensets';
import StatusBadge from './StatusBadge';

const statusBarColor: Record<string, string> = {
  Active: '#F5A623',
  Cleared: '#00C896',
  Info: '#378ADD',
};

const AlarmLog = () => {
  const activeCount = alarms.filter(a => a.status === 'Active').length;
  return (
    <div className="card-surface p-5 animate-fade-up" style={{ animationDelay: '520ms' }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-[13px] font-medium text-foreground">Alarm log</div>
          <div className="text-[11px] text-muted-foreground">Last 24 hours · All units</div>
        </div>
        {activeCount > 0 && (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ background: 'rgba(245,166,35,0.15)', color: '#F5A623' }}>
            {activeCount} active
          </span>
        )}
      </div>
      <div className="space-y-0">
        {alarms.map((a, i) => (
          <div key={a.id} className={`flex items-center gap-3 py-3 ${i < alarms.length - 1 ? 'border-b border-border' : ''}`}>
            <div className="w-[3px] self-stretch rounded-full" style={{ background: statusBarColor[a.status] || '#378ADD' }} />
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-medium text-foreground">{a.name}</div>
              <div className="text-[12px] text-muted-foreground">{a.unitId} · {a.severity}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[11px] text-muted-foreground mb-1">{a.timestamp}</div>
              <StatusBadge status={a.status as any} pulse={a.status === 'Active'} />
            </div>
          </div>
        ))}
      </div>
      <button className="text-teal text-[12px] mt-4 hover:underline">View full alarm history →</button>
    </div>
  );
};

export default AlarmLog;
