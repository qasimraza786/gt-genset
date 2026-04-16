import { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import { gensets } from '@/data/gensets';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Cpu, Upload, Settings2, Smartphone, Radio, Download, Plus, Camera, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

const lifecycleStates = ['In Stock', 'Provisioned', 'Installed', 'Active', 'Inactive >7d', 'Service', 'Decommissioned'];
const controllerProfiles = [
  { name: 'DSE 7320 MKII', registers: 42, devices: 3, protocol: 'Modbus RTU' },
  { name: 'ComAP InteliLite NT', registers: 38, devices: 2, protocol: 'Modbus RTU' },
  { name: 'DATAKOM DKG-309', registers: 35, devices: 1, protocol: 'Modbus RTU' },
  { name: 'DATAKOM DKG-509', registers: 40, devices: 1, protocol: 'Modbus RTU' },
  { name: 'ComAP InteliGen NT', registers: 45, devices: 1, protocol: 'Modbus TCP' },
  { name: 'DSE 8610 MKII', registers: 48, devices: 1, protocol: 'Modbus RTU' },
];

const simInventory = [
  { iccid: '89243012345678901', carrier: 'Vodacom', apn: 'internet.vodacom.cd', dataUsed: '124 MB', overage: false, device: 'GEN-101' },
  { iccid: '89243012345678902', carrier: 'Airtel', apn: 'internet.airtel.cd', dataUsed: '89 MB', overage: false, device: 'GEN-204' },
  { iccid: '89243012345678903', carrier: 'Orange', apn: 'internet.orange.cd', dataUsed: '312 MB', overage: true, device: 'GEN-605' },
  { iccid: '89243012345678904', carrier: 'MTN', apn: 'internet.mtn.cd', dataUsed: '67 MB', overage: false, device: 'GEN-710' },
];

const firmwareQueue = [
  { device: 'GEN-101', action: 'Firmware v2.4.1', status: 'success' },
  { device: 'GEN-309', action: 'Modbus Config Update', status: 'pending' },
  { device: 'GEN-605', action: 'Firmware v2.4.1', status: 'in-progress' },
  { device: 'GEN-818', action: 'Firmware v2.4.1', status: 'failed' },
];

export default function AdminDevices() {
  const [activeLifecycle, setActiveLifecycle] = useState('Active');

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Admin" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
          <div>
            <h1 className="text-xl font-bold text-foreground flex items-center gap-2"><Cpu size={22} className="text-primary" /> Device Provisioning</h1>
            <p className="text-[12px] text-muted-foreground mt-1">Single & bulk provisioning · Controller profiles · SIM & firmware management</p>
          </div>

          {/* Lifecycle filter */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {lifecycleStates.map(s => (
              <button key={s} onClick={() => setActiveLifecycle(s)}
                className={`shrink-0 px-3 py-2 rounded-full text-[11px] font-medium transition-all whitespace-nowrap ${
                  activeLifecycle === s ? 'bg-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground hover:bg-secondary border border-border'
                }`}>
                {s}
              </button>
            ))}
          </div>

          <Tabs defaultValue="single" className="space-y-4">
            <TabsList className="bg-card/50 border border-border rounded-xl p-1.5">
              <TabsTrigger value="single" className="rounded-lg px-4 py-2 text-[12px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Single Provision</TabsTrigger>
              <TabsTrigger value="bulk" className="rounded-lg px-4 py-2 text-[12px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Bulk Upload</TabsTrigger>
              <TabsTrigger value="profiles" className="rounded-lg px-4 py-2 text-[12px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Controller Profiles</TabsTrigger>
              <TabsTrigger value="sim" className="rounded-lg px-4 py-2 text-[12px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">SIM Inventory</TabsTrigger>
              <TabsTrigger value="firmware" className="rounded-lg px-4 py-2 text-[12px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Firmware Queue</TabsTrigger>
            </TabsList>

            {/* Single Provision */}
            <TabsContent value="single">
              <div className="bg-card border border-border rounded-xl p-6">
                <h3 className="text-[14px] font-semibold text-foreground mb-4">Provision New Device</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { label: 'IMEI', placeholder: '35xxxxxxxxxxxxxxx', extra: <button className="text-[10px] text-primary flex items-center gap-1"><Camera size={11} /> Scan</button> },
                    { label: 'SIM ICCID', placeholder: '89243...' },
                    { label: 'Teltonika Model', placeholder: 'Auto-detect from IMEI' },
                    { label: 'Controller Type', type: 'select', options: ['DSE 7320', 'ComAP IL-NT', 'DATAKOM D500', 'SEDEMAC', 'Custom'] },
                    { label: 'Genset kVA', placeholder: 'e.g. 250' },
                    { label: 'Fuel Tank (L)', placeholder: 'e.g. 1000' },
                    { label: 'Client', placeholder: 'Tenant name' },
                    { label: 'Site', placeholder: 'Site name' },
                    { label: 'Install Date', type: 'date' },
                    { label: 'Technician', placeholder: 'Assigned tech' },
                  ].map(field => (
                    <div key={field.label} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">{field.label}</label>
                        {field.extra}
                      </div>
                      {field.type === 'select' ? (
                        <select className="w-full bg-secondary/30 border border-border rounded-lg px-3 py-2.5 text-[12px] text-foreground outline-none focus:border-primary/40">
                          <option value="">Select…</option>
                          {field.options?.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                      ) : (
                        <input type={field.type || 'text'} placeholder={field.placeholder}
                          className="w-full bg-secondary/30 border border-border rounded-lg px-3 py-2.5 text-[12px] text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary/40" />
                      )}
                    </div>
                  ))}
                </div>
                <button onClick={() => toast.success('Device provisioned (demo)')}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90 transition-colors flex items-center gap-2">
                  <Plus size={14} /> Provision Device
                </button>
              </div>
            </TabsContent>

            {/* Bulk Upload */}
            <TabsContent value="bulk">
              <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-semibold text-foreground">Bulk Device Upload</h3>
                  <button className="px-3 py-2 rounded-lg bg-secondary text-foreground text-[12px] font-medium border border-border flex items-center gap-1.5">
                    <Download size={13} /> Download Template
                  </button>
                </div>
                <div className="border-2 border-dashed border-border rounded-xl p-12 text-center hover:border-primary/30 transition-colors cursor-pointer">
                  <Upload size={32} className="mx-auto text-muted-foreground mb-3" />
                  <p className="text-[13px] text-foreground font-medium">Drop Excel file here or click to browse</p>
                  <p className="text-[11px] text-muted-foreground mt-1">Supports .xlsx with pre-filled controller type dropdowns</p>
                </div>
              </div>
            </TabsContent>

            {/* Controller Profiles */}
            <TabsContent value="profiles">
              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="border-b border-border bg-secondary/20">
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Profile</th>
                      <th className="text-center px-4 py-3 text-muted-foreground font-medium">Registers</th>
                      <th className="text-center px-4 py-3 text-muted-foreground font-medium">Protocol</th>
                      <th className="text-center px-4 py-3 text-muted-foreground font-medium">Devices</th>
                      <th className="text-right px-4 py-3 text-muted-foreground font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {controllerProfiles.map(p => (
                      <tr key={p.name} className="border-b border-border/30 hover:bg-secondary/10">
                        <td className="px-4 py-3 font-medium text-foreground">{p.name}</td>
                        <td className="px-4 py-3 text-center text-muted-foreground">{p.registers}</td>
                        <td className="px-4 py-3 text-center text-muted-foreground">{p.protocol}</td>
                        <td className="px-4 py-3 text-center text-foreground">{p.devices}</td>
                        <td className="px-4 py-3 text-right">
                          <button className="text-primary text-[11px] hover:underline mr-3">Edit</button>
                          <button className="text-muted-foreground text-[11px] hover:underline">Clone</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* SIM Inventory */}
            <TabsContent value="sim">
              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="border-b border-border bg-secondary/20">
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">ICCID</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Carrier</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">APN</th>
                      <th className="text-right px-4 py-3 text-muted-foreground font-medium">Data Used</th>
                      <th className="text-center px-4 py-3 text-muted-foreground font-medium">Overage</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Device</th>
                    </tr>
                  </thead>
                  <tbody>
                    {simInventory.map(s => (
                      <tr key={s.iccid} className="border-b border-border/30 hover:bg-secondary/10">
                        <td className="px-4 py-3 font-mono text-foreground text-[11px]">{s.iccid}</td>
                        <td className="px-4 py-3 text-foreground">{s.carrier}</td>
                        <td className="px-4 py-3 text-muted-foreground">{s.apn}</td>
                        <td className="px-4 py-3 text-right text-foreground">{s.dataUsed}</td>
                        <td className="px-4 py-3 text-center">
                          {s.overage ? <AlertTriangle size={14} className="inline text-warning" /> : <span className="text-muted-foreground">—</span>}
                        </td>
                        <td className="px-4 py-3 text-primary font-medium">{s.device}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* Firmware Queue */}
            <TabsContent value="firmware">
              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="border-b border-border bg-secondary/20">
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Device</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Action</th>
                      <th className="text-center px-4 py-3 text-muted-foreground font-medium">Status</th>
                      <th className="text-right px-4 py-3 text-muted-foreground font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {firmwareQueue.map(f => (
                      <tr key={f.device} className="border-b border-border/30 hover:bg-secondary/10">
                        <td className="px-4 py-3 font-medium text-foreground">{f.device}</td>
                        <td className="px-4 py-3 text-muted-foreground">{f.action}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            f.status === 'success' ? 'bg-primary/10 text-primary' :
                            f.status === 'pending' ? 'bg-secondary text-muted-foreground' :
                            f.status === 'in-progress' ? 'bg-info/10 text-info' :
                            'bg-destructive/10 text-destructive'
                          }`}>
                            {f.status === 'success' ? <CheckCircle2 size={11} /> : f.status === 'failed' ? <XCircle size={11} /> : null}
                            {f.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {f.status === 'failed' && <button className="text-primary text-[11px] hover:underline">Retry</button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
