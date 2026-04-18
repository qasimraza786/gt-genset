import { LayoutDashboard, FileText, Bell, Wrench, Settings, Zap, Menu, X, Users, Cpu, CalendarClock, ChevronDown, ChevronRight, Shield, LogOut } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: FileText, label: 'Reports', path: '/reports' },
  { icon: Bell, label: 'Alarms', path: '/alarms' },
  { icon: Wrench, label: 'Maintenance', path: '/maintenance' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

const adminItems = [
  { icon: Users, label: 'Tenants', path: '/admin/tenants' },
  { icon: Cpu, label: 'Devices', path: '/admin/devices' },
  { icon: CalendarClock, label: 'Scheduled Reports', path: '/admin/scheduled-reports' },
  { icon: Shield, label: 'Bulk Control', path: '/control/bulk' },
];

interface SidebarProps {
  activePage?: string;
}

const Sidebar = ({ activePage = 'Dashboard' }: SidebarProps) => {
  const [open, setOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(activePage === 'Admin');
  const [profile, setProfile] = useState<{ username: string; display_name: string | null } | null>(null);
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('username, display_name')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => setProfile(data));
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out');
    navigate('/auth', { replace: true });
  };

  const name = profile?.display_name || profile?.username || user?.email?.split('@')[0] || 'User';
  const initials = name.slice(0, 2).toUpperCase();

  return (
    <>
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed top-4 left-4 z-[2000] p-2.5 rounded-xl bg-card border border-border shadow-lg hover:bg-secondary/50 transition-colors"
        aria-label="Toggle menu"
      >
        {open ? <X size={20} className="text-foreground" /> : <Menu size={20} className="text-foreground" />}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[1999] bg-black/30 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 bottom-0 w-[260px] flex flex-col bg-card border-r border-border z-[2001] shadow-2xl transition-transform duration-300 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-6">
          <div className="flex items-center gap-2.5">
            <Zap size={22} className="text-primary" />
            <span className="text-primary text-[15px] font-medium tracking-wide">Global Tracking</span>
          </div>
          <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-secondary/50">
            <X size={18} className="text-muted-foreground" />
          </button>
        </div>

        <nav className="flex-1 mt-2 space-y-0.5 px-3 overflow-y-auto">
          {navItems.map(item => {
            const isActive = item.label === activePage;
            return (
              <button key={item.label}
                onClick={() => { navigate(item.path); setOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors
                  ${isActive
                    ? 'text-primary border-l-[3px] border-primary'
                    : 'text-muted-foreground hover:text-foreground border-l-[3px] border-transparent'}`}
                style={isActive ? { background: 'hsl(var(--primary) / 0.08)' } : {}}>
                <item.icon size={18} />
                {item.label}
              </button>
            );
          })}

          {/* Admin Section */}
          <div className="pt-4 mt-4 border-t border-border">
            <button onClick={() => setAdminOpen(!adminOpen)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[11px] font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors">
              {adminOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              Admin
            </button>
            {adminOpen && adminItems.map(item => {
              const isActive = item.label === activePage || (activePage === 'Admin');
              return (
                <button key={item.label}
                  onClick={() => { navigate(item.path); setOpen(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium text-muted-foreground hover:text-foreground transition-colors pl-8">
                  <item.icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="px-5 py-5 border-t border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-semibold">{initials}</div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] text-foreground font-medium truncate">{name}</div>
              <div className="text-[11px] text-muted-foreground truncate">{user?.email || 'Fleet Manager'}</div>
            </div>
            <button
              onClick={handleSignOut}
              className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
