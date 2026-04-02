import { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import FuelKpiBar from '@/components/dashboard/FuelKpiBar';
import FuelCommandCenter from '@/components/dashboard/FuelCommandCenter';
import { FleetFuelConsumptionChart, WeeklyFuelSummaryChart } from '@/components/dashboard/FuelCharts';
import TelemetryPanel from '@/components/dashboard/TelemetryPanel';
import AlarmLog from '@/components/dashboard/AlarmLog';
import { LoadProfileChart } from '@/components/dashboard/Charts';
import GensetListItem from '@/components/dashboard/GensetListItem';
import GensetDetailView from '@/components/dashboard/GensetDetailView';
import FuelCostAnalytics from '@/components/dashboard/FuelCostAnalytics';
import { useRealtimeGensets } from '@/hooks/useRealtimeGensets';
import { Fuel, DollarSign, Activity, Truck, Search } from 'lucide-react';

type FilterTab = 'All' | 'Running' | 'Standby' | 'Service';
type DashTab = 'fuel' | 'costs' | 'telemetry' | 'fleet';

const tabs: { id: DashTab; label: string; icon: typeof Fuel }[] = [
  { id: 'fuel', label: 'Fuel Overview', icon: Fuel },
  { id: 'costs', label: 'Cost Analytics', icon: DollarSign },
  { id: 'telemetry', label: 'Telemetry', icon: Activity },
  { id: 'fleet', label: 'Fleet', icon: Truck },
];

const Index = () => {
  const { units: gensets, liveLabel } = useRealtimeGensets(4000);
  const [activeUnit, setActiveUnit] = useState('GEN-101');
  const [filterTab, setFilterTab] = useState<FilterTab>('All');
  const [dashTab, setDashTab] = useState<DashTab>('fleet');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const unit = gensets.find(g => g.id === activeUnit) || gensets[0];
  const filteredGensets = gensets
    .filter(g => filterTab === 'All' || g.status === filterTab)
    .filter(g => searchQuery === '' || g.id.toLowerCase().includes(searchQuery.toLowerCase()) || g.site.toLowerCase().includes(searchQuery.toLowerCase()));
  const filters: FilterTab[] = ['All', 'Running', 'Standby', 'Service'];
  const statusCounts = {
    All: gensets.length,
    Running: gensets.filter(g => g.status === 'Running').length,
    Standby: gensets.filter(g => g.status === 'Standby').length,
    Service: gensets.filter(g => g.status === 'Service').length,
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(o => !o)} />
      <main className="flex-1 lg:ml-[240px] flex flex-col">
        <Topbar liveLabel={liveLabel} />
        <div className="flex-1 p-3 sm:p-4 lg:p-6 space-y-4 lg:space-y-5 overflow-y-auto">
          {/* KPI Summary */}
          <FuelKpiBar />

          {/* Tab Navigation */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-secondary/50 w-full sm:w-fit overflow-x-auto">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setDashTab(t.id)}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-[11px] sm:text-[12px] font-medium transition-all whitespace-nowrap
                  ${t.id === dashTab
                    ? 'bg-primary/10 text-primary shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'}`}>
                <t.icon size={14} />
                <span className="hidden xs:inline">{t.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {dashTab === 'fuel' && (
            <div className="space-y-4 animate-fade-up">
              <FuelCommandCenter onSelectUnit={setActiveUnit} activeUnit={activeUnit} />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <FleetFuelConsumptionChart />
                <WeeklyFuelSummaryChart />
              </div>
            </div>
          )}

          {dashTab === 'costs' && (
            <div className="animate-fade-up">
              <FuelCostAnalytics />
            </div>
          )}

          {dashTab === 'telemetry' && (
            <div className="space-y-4 animate-fade-up">
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                <div className="xl:col-span-2">
                  <TelemetryPanel units={gensets} activeId={activeUnit} onSelectUnit={setActiveUnit} />
                </div>
                <AlarmLog />
              </div>
              <LoadProfileChart />
            </div>
          )}

          {dashTab === 'fleet' && (
            <div className="animate-fade-up flex flex-col lg:flex-row gap-0 lg:h-[calc(100vh-220px)]">
              {/* Left panel — genset list */}
              <div className="w-full lg:w-[380px] shrink-0 card-surface lg:rounded-r-none lg:border-r-0 flex flex-col overflow-hidden max-h-[50vh] lg:max-h-none">
                {/* Search + filter bar */}
                <div className="p-3 border-b border-border space-y-2.5">
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search genset..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-secondary/50 border border-border text-[12px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/30"
                    />
                  </div>
                  <div className="flex gap-1">
                    {filters.map(f => (
                      <button key={f} onClick={() => setFilterTab(f)}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-medium transition-colors
                          ${f === filterTab ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground'}`}>
                        {f} <span className="opacity-50">{statusCounts[f]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Scrollable list */}
                <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
                  {filteredGensets.map(g => (
                    <GensetListItem
                      key={g.id}
                      unit={g}
                      isActive={g.id === activeUnit}
                      onClick={() => setActiveUnit(g.id)}
                    />
                  ))}
                  {filteredGensets.length === 0 && (
                    <div className="text-[12px] text-muted-foreground text-center py-12">No gensets found</div>
                  )}
                </div>
              </div>

              {/* Right panel — detail view */}
              <div className="flex-1 card-surface lg:rounded-l-none overflow-y-auto p-4 lg:p-5" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
                <GensetDetailView unit={unit} onBack={() => setDashTab('fuel')} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
