import { LayoutDashboard, Truck, Activity, FileText, Bell, Wrench, Settings, Zap, Menu, X } from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', active: true },
  { icon: Truck, label: 'Fleet' },
  { icon: Activity, label: 'Telemetry' },
  { icon: FileText, label: 'Reports' },
  { icon: Bell, label: 'Alarms' },
  { icon: Wrench, label: 'Maintenance' },
  { icon: Settings, label: 'Settings' },
];

interface SidebarProps {
  open: boolean;
  onToggle: () => void;
}

const Sidebar = ({ open, onToggle }: SidebarProps) => (
  <>
    {/* Mobile overlay */}
    {open && (
      <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onToggle} />
    )}

    {/* Sidebar */}
    <aside className={`fixed left-0 top-0 bottom-0 w-[240px] flex flex-col z-50 transition-transform duration-300
      ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      style={{ background: '#0D1117', borderRight: '1px solid rgba(255,255,255,0.06)' }}>

      <div className="flex items-center justify-between px-5 py-6">
        <div className="flex items-center gap-2.5">
          <Zap size={22} className="text-teal" />
          <span className="text-teal text-[15px] font-medium tracking-wide">Global Tracking</span>
        </div>
        <button onClick={onToggle} className="lg:hidden text-muted-foreground hover:text-foreground">
          <X size={18} />
        </button>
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

    {/* Mobile hamburger button */}
    <button onClick={onToggle}
      className="fixed top-4 left-4 z-30 lg:hidden p-2 rounded-lg bg-secondary border border-border text-foreground">
      <Menu size={20} />
    </button>
  </>
);

export default Sidebar;
