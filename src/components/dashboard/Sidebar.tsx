import { LayoutDashboard, Truck, Activity, FileText, Bell, Wrench, Settings, Zap } from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', active: true },
  { icon: Truck, label: 'Fleet' },
  { icon: Activity, label: 'Telemetry' },
  { icon: FileText, label: 'Reports' },
  { icon: Bell, label: 'Alarms' },
  { icon: Wrench, label: 'Maintenance' },
  { icon: Settings, label: 'Settings' },
];

const Sidebar = () => (
  <aside className="fixed left-0 top-0 bottom-0 w-[240px] flex flex-col"
    style={{ background: '#0D1117', borderRight: '1px solid rgba(255,255,255,0.06)' }}>
    <div className="flex items-center gap-2.5 px-5 py-6">
      <Zap size={22} className="text-teal" />
      <span className="text-teal text-[15px] font-medium tracking-wide">Global Tracking</span>
    </div>

    <nav className="flex-1 mt-2 space-y-0.5 px-3">
      {navItems.map(item => (
        <button key={item.label}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors
            ${item.active
              ? 'text-teal border-l-[3px] border-teal'
              : 'text-muted-foreground hover:text-foreground border-l-[3px] border-transparent'}`}
          style={item.active ? { background: 'rgba(0,200,150,0.08)' } : {}}>
          <item.icon size={18} />
          {item.label}
        </button>
      ))}
    </nav>

    <div className="px-5 py-5 border-t border-border">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-teal/20 text-teal flex items-center justify-center text-xs font-medium">AK</div>
        <div>
          <div className="text-[13px] text-foreground font-medium">Ahmed Khan</div>
          <div className="text-[11px] text-muted-foreground">Fleet Manager</div>
        </div>
      </div>
    </div>
  </aside>
);

export default Sidebar;
