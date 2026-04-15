import { Search, Bell, ChevronRight, Wifi, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { alarms } from '@/data/gensets';

const Topbar = () => {
  const [showNotif, setShowNotif] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const activeAlarms = alarms.filter(a => a.status === 'Active');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = currentTime.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <header className="flex items-center justify-between px-6 py-3 bg-card border-b border-border backdrop-blur-sm">
      {/* Breadcrumb */}
      <div className="pl-12 flex flex-col">
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-0.5">
          <span>Global Tracking</span>
          <ChevronRight size={10} className="text-muted-foreground/50" />
          <span className="text-foreground font-medium">Dashboard</span>
        </div>
        <h1 className="text-[20px] font-semibold text-foreground tracking-tight">Dashboard</h1>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-md mx-8">
        <div className="relative group">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Search genset, site, alarm..."
            className="w-full bg-muted/50 border border-border rounded-xl pl-10 pr-4 py-2.5 text-[13px] text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary/40 focus:bg-card focus:shadow-sm transition-all"
          />
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        {/* Date & Time */}
        <div className="hidden md:flex items-center gap-2 text-[12px] text-muted-foreground mr-1">
          <Clock size={13} />
          <span className="font-medium text-foreground">{timeStr}</span>
          <span className="text-muted-foreground/60">·</span>
          <span>{dateStr}</span>
        </div>

        {/* Live indicator */}
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-[12px] font-medium border border-primary/15"
          style={{ background: 'hsl(var(--primary) / 0.06)' }}>
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-40" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
          </span>
          <Wifi size={13} className="text-primary" />
          <span className="text-primary">Live</span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotif(!showNotif)}
            className="relative p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all"
          >
            <Bell size={18} />
            {activeAlarms.length > 0 && (
              <span className="absolute top-1 right-1 flex h-4.5 w-4.5 items-center justify-center">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-30" />
                <span className="relative flex h-[18px] w-[18px] rounded-full bg-destructive text-[9px] font-bold items-center justify-center text-destructive-foreground shadow-sm">
                  {activeAlarms.length}
                </span>
              </span>
            )}
          </button>

          {showNotif && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowNotif(false)} />
              <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-2xl shadow-lg z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                  <span className="text-[14px] font-semibold text-foreground">Notifications</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-destructive/10 text-destructive font-medium">
                    {activeAlarms.length} active
                  </span>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {activeAlarms.map(a => (
                    <div key={a.id} className="flex items-start gap-3 px-4 py-3 border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors cursor-pointer">
                      <span className="relative flex h-2.5 w-2.5 mt-1.5 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-warning opacity-40" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-warning" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[12px] font-medium text-foreground truncate">{a.name}</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">{a.unitId} · {a.timestamp}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-2.5 border-t border-border bg-muted/20">
                  <button className="text-primary text-[12px] font-medium hover:underline w-full text-center">
                    View all alarms →
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
