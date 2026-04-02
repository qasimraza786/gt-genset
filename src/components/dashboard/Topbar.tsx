import { Search, Bell } from 'lucide-react';
import { useState } from 'react';
import { alarms } from '@/data/gensets';

interface TopbarProps {
  liveLabel?: string;
}

const Topbar = ({ liveLabel = 'Live · 2 min ago' }: TopbarProps) => {
  const [showNotif, setShowNotif] = useState(false);
  const activeAlarms = alarms.filter(a => a.status === 'Active');

  return (
    <header className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-border gap-3">
      <div className="hidden sm:block shrink-0">
        <h1 className="text-[18px] font-medium text-foreground">Dashboard</h1>
        <p className="text-[12px] text-muted-foreground">Global Tracking / Dashboard</p>
      </div>

      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="text" placeholder="Search genset, site, alarm..."
            className="w-full bg-secondary border border-border rounded-lg pl-10 pr-4 py-2 text-[13px] text-foreground placeholder:text-muted-foreground outline-none focus:border-teal/40" />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] text-teal"
          style={{ background: 'rgba(0,200,150,0.1)' }}>
          <span className="w-2 h-2 rounded-full bg-teal animate-pulse-dot inline-block" />
          {liveLabel}
        </div>

        <div className="relative">
          <button onClick={() => setShowNotif(!showNotif)} className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
            <Bell size={18} />
            {activeAlarms.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-amber text-[10px] font-medium flex items-center justify-center"
                style={{ color: '#0F1117' }}>
                {activeAlarms.length}
              </span>
            )}
          </button>
          {showNotif && (
            <div className="absolute right-0 top-full mt-2 w-72 card-surface p-4 z-50" style={{ borderRadius: 12 }}>
              <div className="text-[13px] font-medium text-foreground mb-3">Notifications</div>
              {activeAlarms.map(a => (
                <div key={a.id} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
                  <span className="w-2 h-2 rounded-full bg-amber mt-1.5 animate-pulse-dot" />
                  <div>
                    <div className="text-[12px] text-foreground">{a.name}</div>
                    <div className="text-[11px] text-muted-foreground">{a.unitId} · {a.timestamp}</div>
                  </div>
                </div>
              ))}
              <button className="text-teal text-[12px] mt-3 hover:underline">View all alarms</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
