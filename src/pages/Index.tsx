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
import { gensets } from '@/data/gensets';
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
  const [activeUnit, setActiveUnit] = useState('GEN-101');
  const [filterTab, setFilterTab] = useState<FilterTab>('All');
  const [dashTab, setDashTab] = useState<DashTab>('fleet');
  const [searchQuery, setSearchQuery] = useState('');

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
      <Sidebar />
      <main className="flex-1 ml-[240px] flex flex-col">
        <Topbar />
        <div className="flex-1 p-6 space-y-5 overflow-y-auto">
          {/* KPI Summary */}
          <FuelKpiBar />

              {/* Tab Navigation */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-secondary/50 w-fit">
                {tabs.map(t => (
                  <button key={t.id} onClick={() => setDashTab(t.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[12px] font-medium transition-all
                      ${t.id === dashTab
                        ? 'bg-primary/10 text-primary shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'}`}>
                    <t.icon size={14} />
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {dashTab === 'fuel' && (
                <div className="space-y-4 animate-fade-up">
                  <FuelCommandCenter onSelectUnit={setActiveUnit} activeUnit={activeUnit} />
                  <div className="grid grid-cols-2 gap-4">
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
                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2">
                      <TelemetryPanel units={gensets} activeId={activeUnit} onSelectUnit={setActiveUnit} />
                    </div>
                    <AlarmLog />
                  </div>
                  <LoadProfileChart />
                </div>
              )}

              {dashTab === 'fleet' && (
                <div className="animate-fade-up">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-[15px] font-medium text-foreground">Fleet overview</div>
                    <div className="flex gap-1">
                      {filters.map(f => (
                        <button key={f} onClick={() => setFilterTab(f)}
                          className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors
                            ${f === filterTab ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground'}`}>
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    {filteredGensets.map(g => (
                      <FleetCard key={g.id} unit={g} isActive={g.id === activeUnit}
                        onClick={() => setActiveUnit(g.id)} onDetailClick={() => openDetail(g.id)} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
