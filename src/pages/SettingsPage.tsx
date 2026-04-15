import { useState, type ReactNode } from 'react';
import { useCurrency } from '@/contexts/CurrencyContext';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import {
  Settings, User, Bell, Shield, Wifi, Monitor, Save, Lock, Eye, EyeOff,
  Globe, DollarSign, Fuel, MapPin, Palette, Thermometer, Ruler, CalendarDays,
  KeyRound, ShieldCheck, ClipboardList, UserCog, Plus, Trash2, Edit2, Check, X
} from 'lucide-react';
import { gensets } from '@/data/gensets';
import { toast } from 'sonner';

type SettingsTab = 'general' | 'notifications' | 'modbus' | 'users' | 'display' | 'security';

type ToggleProps = { on: boolean; onToggle: () => void };
type SectionCardProps = { title: string; icon: any; children: ReactNode };
type SettingRowProps = { label: string; desc?: string; children: ReactNode };
type SelectInputProps = { value: string; onChange: (v: string) => void; options: { value: string; label: string }[] };
type TextInputProps = {
  value: string;
  onChange: (v: string) => void;
  suffix?: string;
  placeholder?: string;
  className?: string;
  align?: 'left' | 'right';
};
type PasswordInputProps = {
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggleShow: () => void;
  placeholder: string;
};

const Toggle = ({ on, onToggle }: ToggleProps) => (
  <button
    type="button"
    onClick={onToggle}
    className={`relative w-11 h-6 rounded-full transition-all duration-200 ${on ? 'bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.4)]' : 'bg-muted'}`}
  >
    <div className={`absolute top-[3px] w-[18px] h-[18px] rounded-full bg-white shadow-md transition-all duration-200 ${on ? 'left-[23px]' : 'left-[3px]'}`} />
  </button>
);

const SectionCard = ({ title, icon: Icon, children }: SectionCardProps) => (
  <div className="bg-card border border-border rounded-xl overflow-hidden">
    <div className="flex items-center gap-2.5 px-5 py-3.5 border-b border-border bg-secondary/30">
      <Icon size={15} className="text-primary" />
      <span className="text-[13px] font-semibold text-foreground">{title}</span>
    </div>
    <div className="p-5 space-y-0">{children}</div>
  </div>
);

const SettingRow = ({ label, desc, children }: SettingRowProps) => (
  <div className="flex items-center justify-between py-3.5 border-b border-border/40 last:border-0">
    <div className="pr-4">
      <div className="text-[13px] font-medium text-foreground">{label}</div>
      {desc && <div className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{desc}</div>}
    </div>
    <div className="shrink-0">{children}</div>
  </div>
);

const SelectInput = ({ value, onChange, options }: SelectInputProps) => (
  <select
    value={value}
    onChange={e => onChange(e.target.value)}
    className="px-3 py-1.5 rounded-lg bg-secondary/50 border border-border text-[12px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
  >
    {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
  </select>
);

const TextInput = ({ value, onChange, suffix, placeholder, className: cls, align }: TextInputProps) => (
  <div className="flex items-center gap-2">
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className={`px-3 py-1.5 rounded-lg bg-secondary/50 border border-border text-[12px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all ${align === 'left' ? 'text-left' : 'text-right'} ${cls || 'w-24'}`}
    />
    {suffix && <span className="text-[11px] text-muted-foreground">{suffix}</span>}
  </div>
);

const PasswordInput = ({ value, onChange, show, onToggleShow, placeholder }: PasswordInputProps) => (
  <div className="relative">
    <input
      type={show ? 'text' : 'password'}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2 pr-9 rounded-lg bg-secondary/50 border border-border text-[12px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
    />
    <button
      type="button"
      onClick={onToggleShow}
      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
    >
      {show ? <EyeOff size={14} /> : <Eye size={14} />}
    </button>
  </div>
);

const SettingsPage = () => {
  const currency = useCurrency();
  const [tab, setTab] = useState<SettingsTab>('general');
  const [darkMode, setDarkMode] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [mapProvider, setMapProvider] = useState('openstreetmap');
  const [timezone, setTimezone] = useState('GMT+5');
  
  // Local fuel price as string for editing
  const [fuelPriceStr, setFuelPriceStr] = useState(String(currency.fuelPrice));
  
  // Notification
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [pushNotif, setPushNotif] = useState(true);
  const [criticalOnly, setCriticalOnly] = useState(false);
  
  // Modbus
  const [modbusProtocol, setModbusProtocol] = useState('TCP');
  const [modbusPort, setModbusPort] = useState('502');
  const [pollRate, setPollRate] = useState('1000');
  const [dataRetention, setDataRetention] = useState('365');
  
  // Security / Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [twoFA, setTwoFA] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('30');
  const [ipWhitelist, setIpWhitelist] = useState(false);
  const [auditLog, setAuditLog] = useState(true);

  // Display
  const [tempUnit, setTempUnit] = useState('celsius');
  const [pressureUnit, setPressureUnit] = useState('bar');
  const [dateFormat, setDateFormat] = useState('dd/mm/yyyy');
  const [compactView, setCompactView] = useState(false);

  const tabs: { key: SettingsTab; label: string; icon: any; desc: string }[] = [
    { key: 'general', label: 'General', icon: Settings, desc: 'System & currency' },
    { key: 'notifications', label: 'Notifications', icon: Bell, desc: 'Alerts & channels' },
    { key: 'modbus', label: 'Modbus / Comms', icon: Wifi, desc: 'Controller setup' },
    { key: 'users', label: 'Users & Access', icon: UserCog, desc: 'Team management' },
    { key: 'display', label: 'Display', icon: Palette, desc: 'UI preferences' },
    { key: 'security', label: 'Security', icon: Shield, desc: 'Password & auth' },
  ];

  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('All password fields are required');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    toast.success('Password changed successfully');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleSave = () => {
    toast.success('Settings saved successfully — applied across all modules');
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Settings" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 flex overflow-hidden">
          {/* Settings sidebar */}
          <div className="w-[240px] shrink-0 border-r border-border bg-card/50 p-4 space-y-1">
            <div className="px-3 py-2 mb-3">
              <h2 className="text-[14px] font-bold text-foreground">Settings</h2>
              <p className="text-[11px] text-muted-foreground">System configuration</p>
            </div>
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                  tab === t.key
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50 border border-transparent'
                }`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tab === t.key ? 'bg-primary/20' : 'bg-secondary/50'}`}>
                  <t.icon size={15} />
                </div>
                <div>
                  <div className="text-[12px] font-medium">{t.label}</div>
                  <div className="text-[10px] text-muted-foreground">{t.desc}</div>
                </div>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
            {tab === 'general' && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-1">General Settings</h2>
                  <p className="text-[12px] text-muted-foreground">System-wide configuration — changes apply across all modules</p>
                </div>

                <SectionCard title="Region & Time" icon={Globe}>
                  <SettingRow label="Timezone" desc="All timestamps and reports use this timezone">
                    <SelectInput value={timezone} onChange={setTimezone} options={[
                      { value: 'GMT+5', label: 'GMT+5 (Pakistan)' },
                      { value: 'GMT+5:30', label: 'GMT+5:30 (India)' },
                      { value: 'GMT+4', label: 'GMT+4 (Gulf)' },
                      { value: 'GMT+3', label: 'GMT+3 (East Africa)' },
                      { value: 'GMT+2', label: 'GMT+2 (Central Africa)' },
                      { value: 'GMT+1', label: 'GMT+1 (West Africa)' },
                      { value: 'GMT+0', label: 'GMT+0 (London)' },
                      { value: 'GMT-5', label: 'GMT-5 (US Eastern)' },
                      { value: 'GMT-8', label: 'GMT-8 (US Pacific)' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="Map Provider" desc="Map tiles used in fleet view">
                    <SelectInput value={mapProvider} onChange={setMapProvider} options={[
                      { value: 'openstreetmap', label: 'OpenStreetMap' },
                      { value: 'google', label: 'Google Maps' },
                      { value: 'mapbox', label: 'Mapbox' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="Auto Refresh" desc="Automatically update dashboard data">
                    <Toggle on={autoRefresh} onToggle={() => setAutoRefresh(!autoRefresh)} />
                  </SettingRow>
                </SectionCard>

                <SectionCard title="Currency Configuration" icon={DollarSign}>
                  <div className="pb-2 mb-2 border-b border-border/40">
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Define your currency manually. This will be used in Fuel Cost, Expenses, Reports, and all financial modules.
                    </p>
                  </div>
                  <SettingRow label="Currency Name" desc="Full name of the currency">
                    <TextInput value={currency.currencyName} onChange={currency.setCurrencyName} className="w-48" placeholder="e.g. Pakistani Rupee" align="left" />
                  </SettingRow>
                  <SettingRow label="Currency Code" desc="3-letter ISO code (e.g. PKR, USD, CDF)">
                    <TextInput value={currency.currencyCode} onChange={currency.setCurrencyCode} className="w-28" placeholder="PKR" align="left" />
                  </SettingRow>
                  <SettingRow label="Currency Symbol" desc="Short symbol shown in UI (e.g. Rs, $, FC)">
                    <TextInput value={currency.currencySymbol} onChange={currency.setCurrencySymbol} className="w-24" placeholder="Rs" align="left" />
                  </SettingRow>
                  <div className="mt-3 pt-3 border-t border-border/40">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/10">
                      <Check size={13} className="text-primary" />
                      <span className="text-[11px] text-primary font-medium">
                        Preview: {currency.currencySymbol} 1,000.00 {currency.currencyCode} ({currency.currencyName})
                      </span>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard title="Fuel Pricing" icon={Fuel}>
                  <SettingRow label="Diesel Rate per Litre" desc={`Current fuel price in ${currency.currencyCode}. Used for cost calculations across all reports.`}>
                    <TextInput value={fuelPriceStr} onChange={(v) => { setFuelPriceStr(v); currency.setFuelPrice(parseFloat(v) || 0); }} suffix={`${currency.currencySymbol}/L`} />
                  </SettingRow>
                  <div className="mt-3 pt-3 border-t border-border/40">
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: 'Per Litre', value: `${currency.currencySymbol} ${fuelPriceStr}` },
                        { label: 'Per 100L', value: `${currency.currencySymbol} ${(parseFloat(fuelPriceStr || '0') * 100).toLocaleString()}` },
                        { label: 'Per 1000L', value: `${currency.currencySymbol} ${(parseFloat(fuelPriceStr || '0') * 1000).toLocaleString()}` },
                      ].map(c => (
                        <div key={c.label} className="text-center p-2.5 rounded-lg bg-secondary/30 border border-border/50">
                          <div className="text-[10px] text-muted-foreground mb-1">{c.label}</div>
                          <div className="text-[13px] font-bold text-foreground">{c.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </SectionCard>
              </div>
            )}

            {tab === 'notifications' && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-1">Notification Settings</h2>
                  <p className="text-[12px] text-muted-foreground">Configure alarm and alert delivery channels</p>
                </div>
                <SectionCard title="Delivery Channels" icon={Bell}>
                  <SettingRow label="Email Alerts" desc="Send alarm notifications via email">
                    <Toggle on={emailAlerts} onToggle={() => setEmailAlerts(!emailAlerts)} />
                  </SettingRow>
                  <SettingRow label="SMS Alerts" desc="Send critical alerts via SMS">
                    <Toggle on={smsAlerts} onToggle={() => setSmsAlerts(!smsAlerts)} />
                  </SettingRow>
                  <SettingRow label="Push Notifications" desc="Browser push notifications">
                    <Toggle on={pushNotif} onToggle={() => setPushNotif(!pushNotif)} />
                  </SettingRow>
                  <SettingRow label="Critical Only Mode" desc="Only send Critical and High severity alarms">
                    <Toggle on={criticalOnly} onToggle={() => setCriticalOnly(!criticalOnly)} />
                  </SettingRow>
                </SectionCard>
                <SectionCard title="Notification Recipients" icon={User}>
                  <div className="space-y-0">
                    {[
                      { name: 'Ahmed Khan', email: 'ahmed@globaltracking.pk', role: 'Fleet Manager', active: true },
                      { name: 'Bilal Raza', email: 'bilal@globaltracking.pk', role: 'Technician', active: true },
                      { name: 'Usman Ali', email: 'usman@globaltracking.pk', role: 'Technician', active: false },
                    ].map(r => (
                      <div key={r.email} className="flex items-center justify-between py-3 border-b border-border/40 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[11px] font-bold">
                            {r.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div className="text-[12px] font-medium text-foreground">{r.name}</div>
                            <div className="text-[11px] text-muted-foreground">{r.email} · {r.role}</div>
                          </div>
                        </div>
                        <Toggle on={r.active} onToggle={() => {}} />
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>
            )}

            {tab === 'modbus' && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-1">Modbus / Communications</h2>
                  <p className="text-[12px] text-muted-foreground">Controller communication and data acquisition settings</p>
                </div>
                <SectionCard title="Protocol Settings" icon={Wifi}>
                  <SettingRow label="Protocol" desc="Communication protocol for controller polling">
                    <SelectInput value={modbusProtocol} onChange={setModbusProtocol} options={[
                      { value: 'TCP', label: 'Modbus TCP/IP' },
                      { value: 'RTU', label: 'Modbus RTU (RS-485)' },
                      { value: 'ASCII', label: 'Modbus ASCII' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="Default Port" desc="TCP port for Modbus communication">
                    <TextInput value={modbusPort} onChange={setModbusPort} />
                  </SettingRow>
                  <SettingRow label="Poll Rate" desc="Register polling interval">
                    <TextInput value={pollRate} onChange={setPollRate} suffix="ms" />
                  </SettingRow>
                  <SettingRow label="Data Retention" desc="How long to keep historical data">
                    <TextInput value={dataRetention} onChange={setDataRetention} suffix="days" />
                  </SettingRow>
                </SectionCard>
                <SectionCard title="Controller Connections" icon={Wifi}>
                  <div className="space-y-0">
                    {gensets.map(g => (
                      <div key={g.id} className="flex items-center justify-between py-3 border-b border-border/40 last:border-0">
                        <div>
                          <div className="text-[12px] font-medium text-foreground">{g.id} — {g.controllerModel}</div>
                          <div className="text-[11px] text-muted-foreground">{g.controller} · {g.site}</div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className={`w-2 h-2 rounded-full ${g.status !== 'Service' ? 'bg-emerald-500 shadow-[0_0_6px_hsl(142,71%,45%/0.5)]' : 'bg-red-500'}`} />
                          <span className="text-[11px] text-muted-foreground">{g.status !== 'Service' ? 'Connected' : 'Offline'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>
            )}

            {tab === 'users' && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-1">Users & Access Control</h2>
                  <p className="text-[12px] text-muted-foreground">Manage team members and their permissions</p>
                </div>
                <SectionCard title="Team Members" icon={UserCog}>
                  <div className="space-y-0">
                    {[
                      { name: 'Ahmed Khan', email: 'ahmed@globaltracking.pk', role: 'Admin', last: '2 min ago' },
                      { name: 'Bilal Raza', email: 'bilal@globaltracking.pk', role: 'Technician', last: '1 hr ago' },
                      { name: 'Usman Ali', email: 'usman@globaltracking.pk', role: 'Technician', last: '3 hrs ago' },
                      { name: 'Sara Malik', email: 'sara@globaltracking.pk', role: 'Viewer', last: 'Yesterday' },
                    ].map(u => (
                      <div key={u.email} className="flex items-center justify-between py-3.5 border-b border-border/40 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-primary/15 text-primary flex items-center justify-center text-[12px] font-bold">
                            {u.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div className="text-[13px] font-medium text-foreground">{u.name}</div>
                            <div className="text-[11px] text-muted-foreground">{u.email}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${
                            u.role === 'Admin' ? 'bg-primary/10 text-primary' : u.role === 'Technician' ? 'bg-amber-500/10 text-amber-500' : 'bg-secondary text-muted-foreground'
                          }`}>{u.role}</span>
                          <span className="text-[11px] text-muted-foreground">{u.last}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>
            )}

            {tab === 'display' && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-1">Display Settings</h2>
                  <p className="text-[12px] text-muted-foreground">Customize dashboard appearance and units</p>
                </div>
                <SectionCard title="Theme & Layout" icon={Palette}>
                  <SettingRow label="Dark Mode" desc="Toggle between dark and light themes">
                    <Toggle on={darkMode} onToggle={() => setDarkMode(!darkMode)} />
                  </SettingRow>
                  <SettingRow label="Compact View" desc="Use condensed layout for genset list">
                    <Toggle on={compactView} onToggle={() => setCompactView(!compactView)} />
                  </SettingRow>
                </SectionCard>
                <SectionCard title="Units & Format" icon={Ruler}>
                  <SettingRow label="Temperature Unit">
                    <SelectInput value={tempUnit} onChange={setTempUnit} options={[
                      { value: 'celsius', label: '°C (Celsius)' },
                      { value: 'fahrenheit', label: '°F (Fahrenheit)' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="Pressure Unit">
                    <SelectInput value={pressureUnit} onChange={setPressureUnit} options={[
                      { value: 'bar', label: 'bar' },
                      { value: 'psi', label: 'PSI' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="Date Format">
                    <SelectInput value={dateFormat} onChange={setDateFormat} options={[
                      { value: 'dd/mm/yyyy', label: 'DD/MM/YYYY' },
                      { value: 'mm/dd/yyyy', label: 'MM/DD/YYYY' },
                      { value: 'yyyy-mm-dd', label: 'YYYY-MM-DD' },
                    ]} />
                  </SettingRow>
                </SectionCard>
              </div>
            )}

            {tab === 'security' && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-1">Security Settings</h2>
                  <p className="text-[12px] text-muted-foreground">Authentication, password management, and access control</p>
                </div>
                <SectionCard title="Change Password" icon={Lock}>
                  <div className="space-y-3 py-2">
                    <div>
                      <label className="text-[11px] font-medium text-muted-foreground mb-1.5 block">Current Password</label>
                      <PasswordInput value={currentPassword} onChange={setCurrentPassword} show={showCurrentPw} onToggleShow={() => setShowCurrentPw(!showCurrentPw)} placeholder="Enter current password" />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-muted-foreground mb-1.5 block">New Password</label>
                      <PasswordInput value={newPassword} onChange={setNewPassword} show={showNewPw} onToggleShow={() => setShowNewPw(!showNewPw)} placeholder="Enter new password (min 8 chars)" />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-muted-foreground mb-1.5 block">Confirm New Password</label>
                      <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter new password"
                        className="w-full px-3 py-2 rounded-lg bg-secondary/50 border border-border text-[12px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                    </div>
                    <button onClick={handlePasswordChange}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90 transition-all">
                      <KeyRound size={13} /> Update Password
                    </button>
                  </div>
                </SectionCard>
                <SectionCard title="Authentication & Access" icon={ShieldCheck}>
                  <SettingRow label="Two-Factor Authentication" desc="Require 2FA for all admin accounts">
                    <Toggle on={twoFA} onToggle={() => setTwoFA(!twoFA)} />
                  </SettingRow>
                  <SettingRow label="Session Timeout" desc="Auto-logout after inactivity">
                    <SelectInput value={sessionTimeout} onChange={setSessionTimeout} options={[
                      { value: '15', label: '15 minutes' },
                      { value: '30', label: '30 minutes' },
                      { value: '60', label: '1 hour' },
                      { value: '480', label: '8 hours' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="IP Whitelisting" desc="Restrict access to specific IP addresses">
                    <Toggle on={ipWhitelist} onToggle={() => setIpWhitelist(!ipWhitelist)} />
                  </SettingRow>
                  <SettingRow label="Audit Logging" desc="Log all user actions and configuration changes">
                    <Toggle on={auditLog} onToggle={() => setAuditLog(!auditLog)} />
                  </SettingRow>
                  <SettingRow label="API Key" desc="For third-party integrations">
                    <span className="text-[11px] font-mono text-muted-foreground bg-secondary/50 px-3 py-1.5 rounded-lg border border-border/50">gt_••••••••••••k4m2</span>
                  </SettingRow>
                </SectionCard>
              </div>
            )}

            <div className="max-w-2xl mt-6">
              <button onClick={handleSave}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-[12px] font-semibold hover:bg-primary/90 transition-all shadow-[0_0_12px_hsl(var(--primary)/0.3)]">
                <Save size={14} /> Save All Changes
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SettingsPage;
