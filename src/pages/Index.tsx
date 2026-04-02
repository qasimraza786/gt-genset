import { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import KpiBar from '@/components/dashboard/KpiBar';
import TelemetryPanel from '@/components/dashboard/TelemetryPanel';
import LoadRing from '@/components/dashboard/LoadRing';
import FuelTank from '@/components/dashboard/FuelTank';
import AlarmLog from '@/components/dashboard/AlarmLog';
import { LoadProfileChart, WeeklyEnergyChart } from '@/components/dashboard/Charts';
import FleetCard from '@/components/dashboard/FleetCard';
import { gensets } from '@/data/gensets';

type FilterTab = 'All' | 'Running' | 'Standby' | 'Service';

const Index = () => {
  const [activeUnit, setActiveUnit] = useState('GEN-101');
  const [filterTab, setFilterTab] = useState<FilterTab>('All');

  const unit = gensets.find(g => g.id === activeUnit) || gensets[0];
  const filteredGensets = filterTab === 'All' ? gensets : gensets.filter(g => g.status === filterTab);
  const filters: FilterTab[] = ['All', 'Running', 'Standby', 'Service'];

  return (
    <div className="flex min-h-screen" style={{ background: '#0F1117' }}>
      <Sidebar />
      <main className="flex-1 ml-[240px] flex flex-col">
        <Topbar />
        <div className="flex-1 p-6 space-y-4 overflow-y-auto">
          {/* Section 1 - KPI */}
          <KpiBar />

          {/* Section 2 - Telemetry */}
          <TelemetryPanel units={gensets} activeId={activeUnit} onSelectUnit={setActiveUnit} />

          {/* Section 3 - Three column */}
          <div className="grid grid-cols-3 gap-4">
            <LoadRing unit={unit} />
            <FuelTank unit={unit} />
            <AlarmLog />
          </div>

          {/* Section 4 - Charts */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <LoadProfileChart />
            </div>
            <WeeklyEnergyChart />
          </div>

          {/* Section 5 - Fleet Overview */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="text-[15px] font-medium text-foreground">Fleet overview</div>
              <div className="flex gap-1">
                {filters.map(f => (
                  <button key={f} onClick={() => setFilterTab(f)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors
                      ${f === filterTab ? 'text-teal' : 'text-muted-foreground hover:text-foreground'}`}
                    style={f === filterTab ? { background: 'rgba(0,200,150,0.1)' } : {}}>
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4">
              {filteredGensets.map(g => (
                <FleetCard key={g.id} unit={g} isActive={g.id === activeUnit}
                  onClick={() => setActiveUnit(g.id)} />
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
