import { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import { gensets } from '@/data/gensets';
import { ChevronRight, ChevronDown, MoreHorizontal, Users, Building2, Cpu, MapPin, Search, Download } from 'lucide-react';
import { toast } from 'sonner';

interface TenantNode {
  name: string;
  type: 'tenant' | 'site' | 'genset';
  children?: TenantNode[];
  data?: Record<string, any>;
}

const sites = [...new Set(gensets.map(g => g.site))];
const tenantTree: TenantNode[] = [
  {
    name: 'Super Admin',
    type: 'tenant',
    children: [
      {
        name: 'Bralima DRC',
        type: 'tenant',
        data: { gensets: 12, kVA: 3200, mrr: 24500, lastLogin: '2h ago', payment: 'active', contract: 'Enterprise' },
        children: sites.slice(0, 4).map(s => ({
          name: s,
          type: 'site' as const,
          children: gensets.filter(g => g.site === s).map(g => ({
            name: g.id,
            type: 'genset' as const,
            data: { status: g.status, kW: g.ratedKW },
          })),
        })),
      },
      {
        name: 'Mining Corp SA',
        type: 'tenant',
        data: { gensets: 8, kVA: 2400, mrr: 18200, lastLogin: '1d ago', payment: 'active', contract: 'Pro' },
        children: sites.slice(4).map(s => ({
          name: s,
          type: 'site' as const,
          children: gensets.filter(g => g.site === s).map(g => ({
            name: g.id,
            type: 'genset' as const,
            data: { status: g.status, kW: g.ratedKW },
          })),
        })),
      },
    ],
  },
];

function TreeNode({ node, depth = 0 }: { node: TenantNode; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;
  const Icon = node.type === 'tenant' ? Building2 : node.type === 'site' ? MapPin : Cpu;

  return (
    <div>
      <div
        className={`flex items-center gap-2 py-2.5 px-3 hover:bg-secondary/30 rounded-lg cursor-pointer transition-colors`}
        style={{ paddingLeft: `${depth * 20 + 12}px` }}
        onClick={() => hasChildren && setExpanded(!expanded)}
      >
        {hasChildren ? (
          expanded ? <ChevronDown size={14} className="text-muted-foreground shrink-0" /> : <ChevronRight size={14} className="text-muted-foreground shrink-0" />
        ) : <div className="w-3.5" />}
        <Icon size={14} className={node.type === 'tenant' ? 'text-primary' : node.type === 'site' ? 'text-info' : 'text-muted-foreground'} />
        <span className="text-[12px] font-medium text-foreground flex-1">{node.name}</span>
        {node.type === 'tenant' && node.data && (
          <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
            <span>{node.data.gensets} gensets</span>
            <span>{node.data.kVA} kVA</span>
            <span className="font-medium text-foreground">${node.data.mrr?.toLocaleString()}/mo</span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${node.data.payment === 'active' ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
              {node.data.payment}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-secondary text-[10px] font-medium">{node.data.contract}</span>
            <button onClick={e => { e.stopPropagation(); toast.info('Actions menu'); }} className="p-1 hover:bg-secondary rounded">
              <MoreHorizontal size={14} />
            </button>
          </div>
        )}
        {node.type === 'genset' && node.data && (
          <div className="flex items-center gap-3 text-[11px]">
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${node.data.status === 'Running' ? 'badge-running' : node.data.status === 'Standby' ? 'badge-standby' : 'badge-fault'}`}>
              {node.data.status}
            </span>
            <span className="text-muted-foreground">{node.data.kW} kW</span>
          </div>
        )}
      </div>
      {expanded && hasChildren && node.children!.map((child, i) => (
        <TreeNode key={`${child.name}-${i}`} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function AdminTenants() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activePage="Admin" />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground flex items-center gap-2"><Users size={22} className="text-primary" /> Tenant Management</h1>
              <p className="text-[12px] text-muted-foreground mt-1">Hierarchical view: Super Admin → Tenant → Site → Genset</p>
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input placeholder="Search tenants…" className="bg-secondary/30 border border-border rounded-lg pl-9 pr-4 py-2 text-[12px] text-foreground outline-none focus:border-primary/40 w-56" />
              </div>
              <button className="px-3 py-2 rounded-lg bg-secondary text-foreground text-[12px] font-medium border border-border hover:bg-secondary/80 flex items-center gap-1.5">
                <Download size={13} /> Export
              </button>
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-3">
            {tenantTree.map((node, i) => <TreeNode key={i} node={node} />)}
          </div>
        </div>
      </main>
    </div>
  );
}
