import { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import { Settings, User, Bell, Shield, Wifi, Monitor, Database, Globe, Mail, Key, ToggleLeft, ChevronRight, Save, Moon, Sun } from 'lucide-react';
import { gensets } from '@/data/gensets';

type SettingsTab = 'general' | 'notifications' | 'modbus' | 'users' | 'display' | 'security';

const SettingsPage = () => {
  const [tab, setTab] = useState<SettingsTab>('general');
  const [darkMode, setDarkMode] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState('3');
  const [mapProvider, setMapProvider] = useState('openstreetmap');
  const [timezone, setTimezone] = useState('Africa/Kinshasa');
  const [currency, setCurrency] = useState('CDF');
  const [fuelPrice, setFuelPrice] = useState('3200');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [pushNotif, setPushNotif] = useState(true);
  const [criticalOnly, setCriticalOnly] = useState(false);
  const [modbusProtocol, setModbusProtocol] = useState('TCP');
  const [modbusPort, setModbusPort] = useState('502');
  const [pollRate, setPollRate] = useState('1000');
  const [dataRetention, setDataRetention] = useState('365');

  const tabs: { key: SettingsTab; label: string; icon: any }[] = [
    { key: 'general', label: 'General', icon: Settings },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'modbus', label: 'Modbus / Comms', icon: Wifi },
    { key: 'users', label: 'Users & Access', icon: User },
    { key: 'display', label: 'Display', icon: Monitor },
    { key: 'security', label: 'Security', icon: Shield },
  ];

  const Toggle = ({ on, onToggle }: { on: boolean; onToggle: () => void }) => (
    <button onClick={onToggle}
      className={`relative w-10 h-5 rounded-full transition-colors ${on ? 'bg-primary' : 'bg-muted'}`}>
      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5.5 left-[22px]' : 'left-[2px]'}`} />
    </button>
  );

  const SettingRow = ({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
      <div>
        <div className="text-[13px] font-medium text-foreground">{label}</div>
        {desc && <div className="text-[11px] text-muted-foreground mt-0.5">{desc}</div>}
      </div>
      <div>{children}</div>
    </div>
  );

  const SelectInput = ({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) => (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="px-3 py-1.5 rounded-lg bg-secondary/50 border border-border text-[12px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary/30">
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );

  const TextInput = ({ value, onChange, suffix }: { value: string; onChange: (v: string) => void; suffix?: string }) => (
    <div className="flex items-center gap-2">
      <input type="text" value={value} onChange={e => onChange(e.target.value)}
        className="w-24 px-3 py-1.5 rounded-lg bg-secondary/50 border border-border text-[12px] text-foreground text-right focus:outline-none focus:ring-1 focus:ring-primary/30" />
      {suffix && <span className="text-[11px] text-muted-foreground">{suffix}</span>}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Settings" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 flex overflow-hidden">
          {/* Settings sidebar */}
          <div className="w-[220px] shrink-0 border-r border-border bg-card p-4 space-y-1">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[12px] font-medium transition-colors ${
                  tab === t.key ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                }`}>
                <t.icon size={15} />
                {t.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
            {tab === 'general' && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-1">General Settings</h2>
                  <p className="text-[12px] text-muted-foreground">System-wide configuration and preferences</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-5 space-y-0">
                  <SettingRow label="Timezone" desc="All timestamps use this timezone">
                    <SelectInput value={timezone} onChange={setTimezone} options={[
                      { value: 'Asia/Karachi', label: 'PKT (UTC+5)' },
                      { value: 'Asia/Dubai', label: 'GST (UTC+4)' },
                      { value: 'UTC', label: 'UTC' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="Currency" desc="For fuel cost and financial reports">
                    <SelectInput value={currency} onChange={setCurrency} options={[
                      { value: 'PKR', label: 'PKR (₨)' },
                      { value: 'USD', label: 'USD ($)' },
                      { value: 'AED', label: 'AED (د.إ)' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="Fuel Price" desc="Current diesel rate per litre">
                    <TextInput value={fuelPrice} onChange={setFuelPrice} suffix={`${currency}/L`} />
                  </SettingRow>
                  <SettingRow label="Auto Refresh" desc="Automatically update dashboard data">
                    <Toggle on={autoRefresh} onToggle={() => setAutoRefresh(!autoRefresh)} />
                  </SettingRow>
                  <SettingRow label="Refresh Interval" desc="Data polling frequency">
                    <SelectInput value={refreshInterval} onChange={setRefreshInterval} options={[
                      { value: '1', label: '1 second' },
                      { value: '3', label: '3 seconds' },
                      { value: '5', label: '5 seconds' },
                      { value: '10', label: '10 seconds' },
                      { value: '30', label: '30 seconds' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="Map Provider">
                    <SelectInput value={mapProvider} onChange={setMapProvider} options={[
                      { value: 'openstreetmap', label: 'OpenStreetMap' },
                      { value: 'google', label: 'Google Maps' },
                      { value: 'mapbox', label: 'Mapbox' },
                    ]} />
                  </SettingRow>
                </div>
              </div>
            )}

            {tab === 'notifications' && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-1">Notification Settings</h2>
                  <p className="text-[12px] text-muted-foreground">Configure alarm and alert delivery channels</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-5 space-y-0">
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
                </div>
                <div className="bg-card border border-border rounded-xl p-5">
                  <h3 className="text-[13px] font-semibold text-foreground mb-3">Notification Recipients</h3>
                  <div className="space-y-2">
                    {[
                      { name: 'Ahmed Khan', email: 'ahmed@globaltracking.pk', role: 'Fleet Manager', active: true },
                      { name: 'Bilal Raza', email: 'bilal@globaltracking.pk', role: 'Technician', active: true },
                      { name: 'Usman Ali', email: 'usman@globaltracking.pk', role: 'Technician', active: false },
                    ].map(r => (
                      <div key={r.email} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[11px] font-medium">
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
                </div>
              </div>
            )}

            {tab === 'modbus' && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-1">Modbus / Communications</h2>
                  <p className="text-[12px] text-muted-foreground">Controller communication and data acquisition settings</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-5 space-y-0">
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
                </div>
                <div className="bg-card border border-border rounded-xl p-5">
                  <h3 className="text-[13px] font-semibold text-foreground mb-3">Controller Connections</h3>
                  <div className="space-y-2">
                    {gensets.map(g => (
                      <div key={g.id} className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0">
                        <div>
                          <div className="text-[12px] font-medium text-foreground">{g.id} — {g.controllerModel}</div>
                          <div className="text-[11px] text-muted-foreground">{g.controller} · {g.site}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`w-2 h-2 rounded-full ${g.status !== 'Service' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                          <span className="text-[11px] text-muted-foreground">{g.status !== 'Service' ? 'Connected' : 'Offline'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'users' && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-1">Users & Access Control</h2>
                  <p className="text-[12px] text-muted-foreground">Manage team members and their permissions</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-5">
                  <div className="space-y-3">
                    {[
                      { name: 'Ahmed Khan', email: 'ahmed@globaltracking.pk', role: 'Admin', last: '2 min ago' },
                      { name: 'Bilal Raza', email: 'bilal@globaltracking.pk', role: 'Technician', last: '1 hr ago' },
                      { name: 'Usman Ali', email: 'usman@globaltracking.pk', role: 'Technician', last: '3 hrs ago' },
                      { name: 'Sara Malik', email: 'sara@globaltracking.pk', role: 'Viewer', last: 'Yesterday' },
                    ].map(u => (
                      <div key={u.email} className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[12px] font-medium">
                            {u.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div className="text-[13px] font-medium text-foreground">{u.name}</div>
                            <div className="text-[11px] text-muted-foreground">{u.email}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            u.role === 'Admin' ? 'bg-primary/10 text-primary' : u.role === 'Technician' ? 'bg-amber-500/10 text-amber-500' : 'bg-secondary text-muted-foreground'
                          }`}>{u.role}</span>
                          <span className="text-[11px] text-muted-foreground">Last: {u.last}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'display' && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-1">Display Settings</h2>
                  <p className="text-[12px] text-muted-foreground">Customize the dashboard appearance</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-5 space-y-0">
                  <SettingRow label="Dark Mode" desc="Toggle between dark and light themes">
                    <Toggle on={darkMode} onToggle={() => setDarkMode(!darkMode)} />
                  </SettingRow>
                  <SettingRow label="Temperature Unit" desc="Display temperature in °C or °F">
                    <SelectInput value="celsius" onChange={() => {}} options={[
                      { value: 'celsius', label: '°C (Celsius)' },
                      { value: 'fahrenheit', label: '°F (Fahrenheit)' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="Pressure Unit" desc="Display pressure in bar or PSI">
                    <SelectInput value="bar" onChange={() => {}} options={[
                      { value: 'bar', label: 'bar' },
                      { value: 'psi', label: 'PSI' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="Date Format">
                    <SelectInput value="dd/mm/yyyy" onChange={() => {}} options={[
                      { value: 'dd/mm/yyyy', label: 'DD/MM/YYYY' },
                      { value: 'mm/dd/yyyy', label: 'MM/DD/YYYY' },
                      { value: 'yyyy-mm-dd', label: 'YYYY-MM-DD' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="Compact View" desc="Use condensed layout for genset list">
                    <Toggle on={false} onToggle={() => {}} />
                  </SettingRow>
                </div>
              </div>
            )}

            {tab === 'security' && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-1">Security</h2>
                  <p className="text-[12px] text-muted-foreground">Authentication and access security settings</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-5 space-y-0">
                  <SettingRow label="Two-Factor Authentication" desc="Require 2FA for all admin accounts">
                    <Toggle on={true} onToggle={() => {}} />
                  </SettingRow>
                  <SettingRow label="Session Timeout" desc="Auto-logout after inactivity">
                    <SelectInput value="30" onChange={() => {}} options={[
                      { value: '15', label: '15 minutes' },
                      { value: '30', label: '30 minutes' },
                      { value: '60', label: '1 hour' },
                      { value: '480', label: '8 hours' },
                    ]} />
                  </SettingRow>
                  <SettingRow label="IP Whitelisting" desc="Restrict access to specific IP addresses">
                    <Toggle on={false} onToggle={() => {}} />
                  </SettingRow>
                  <SettingRow label="Audit Logging" desc="Log all user actions and configuration changes">
                    <Toggle on={true} onToggle={() => {}} />
                  </SettingRow>
                  <SettingRow label="API Key" desc="For third-party integrations">
                    <span className="text-[11px] font-mono text-muted-foreground bg-secondary/50 px-3 py-1.5 rounded-lg">gt_••••••••••••k4m2</span>
                  </SettingRow>
                </div>
              </div>
            )}

            <div className="max-w-2xl mt-6">
              <button className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90 transition-colors">
                <Save size={14} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SettingsPage;
