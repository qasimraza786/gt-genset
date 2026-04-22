import { useState, useMemo } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import { getLoadColor, getFuelColor, getCoolantColor } from '@/lib/thresholds';
import { Fuel, Thermometer, Zap, Clock } from 'lucide-react';
import Topbar from '@/components/dashboard/Topbar';
import GensetListItem from '@/components/dashboard/GensetListItem';
import GensetDetailView from '@/components/dashboard/GensetDetailView';
import MapView from '@/components/dashboard/MapView';
import FuelKpiBar from '@/components/dashboard/FuelKpiBar';
import { useGensets } from '@/contexts/GensetContext';
import { Search, AlertTriangle } from 'lucide-react';

type FilterTab = 'All' | 'Running' | 'Standby' | 'Service' | 'Alarm';

const statusColors: Record<FilterTab, string> = {
  All: 'bg-primary text-primary-foreground',
  Running: 'bg-green-500 text-white',
  Standby: 'bg-blue-500 text-white',
  Service: 'bg-amber-500 text-white',
  Alarm: 'bg-red-600 text-white',
};

const Index = () => {
  const { gensets } = useGensets();
  const [activeUnit, setActiveUnit] = useState('GEN-101');
  const [filterTab, setFilterTab] = useState<FilterTab>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showDetail, setShowDetail] = useState(false);

  const unit = gensets.find(g => g.id === activeUnit) || gensets[0];

  const statusCounts = useMemo(() => ({
    All: gensets.length,
    Running: gensets.filter(g => g.status === 'Running').length,
    Standby: gensets.filter(g => g.status === 'Standby').length,
    Service: gensets.filter(g => g.status === 'Service').length,
    Alarm: gensets.filter(g => g.activeAlarms.length > 0).length,
  }), [gensets]);

  const filteredGensets = useMemo(() => {
    return gensets
      .filter(g => {
        if (filterTab === 'All') return true;
        if (filterTab === 'Alarm') return g.activeAlarms.length > 0;
        return g.status === filterTab;
      })
      .filter(g => searchQuery === '' || g.id.toLowerCase().includes(searchQuery.toLowerCase()) || g.site.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [gensets, filterTab, searchQuery]);

  const filters: FilterTab[] = ['All', 'Running', 'Standby', 'Service', 'Alarm'];

  const handleSelectUnit = (id: string) => {
    setActiveUnit(id);
  };

  const handleOpenDetail = (id: string) => {
    setActiveUnit(id);
    setShowDetail(true);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar />
        <FuelKpiBar gensets={gensets} />

        {/* Status filter badges bar */}
        <div className="flex items-center gap-3 px-5 py-3 border-b border-border bg-card">
          <div className="w-8" />

          {/* Search */}
          <div className="relative w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search genset..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-secondary/50 border border-border text-[12px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/30"
            />
          </div>

          {/* Filter badges */}
          <div className="flex items-center gap-2 ml-auto">
            {filters.map(f => (
              <button
                key={f}
                onClick={() => setFilterTab(f)}
                className={`px-4 py-1.5 rounded-full text-[12px] font-semibold transition-all border-2 flex items-center gap-1.5 ${
                  f === filterTab
                    ? `${statusColors[f]} border-transparent shadow-sm`
                    : 'bg-card text-muted-foreground border-border hover:border-foreground/20'
                } ${f === 'Alarm' && statusCounts.Alarm > 0 && f !== filterTab ? 'animate-pulse' : ''}`}
              >
                {f === 'Alarm' && <AlertTriangle size={12} />}
                {statusCounts[f]} {f.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Main content: list + map/detail */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left panel — genset list */}
          <div className="w-[380px] shrink-0 border-r border-border bg-card flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
              {filteredGensets.map(g => (
                <GensetListItem
                  key={g.id}
                  unit={g}
                  isActive={g.id === activeUnit}
                  onClick={() => handleSelectUnit(g.id)}
                  onViewDetails={() => handleOpenDetail(g.id)}
                />
              ))}
              {filteredGensets.length === 0 && (
                <div className="text-[12px] text-muted-foreground text-center py-12">No gensets found</div>
              )}
            </div>
          </div>

          {/* Right panel — conditionally map or detail */}
          <div className="flex-1 relative">
            {!showDetail ? (
              <>
                <MapView units={gensets} activeUnit={activeUnit} onSelectUnit={handleSelectUnit} />

                {/* Map header — honest labelling (no live GPS over Modbus) */}
                <div className="absolute top-3 left-3 z-[1000] flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card/95 backdrop-blur-sm border border-border shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-info" />
                  <div>
                    <div className="text-[11px] font-semibold text-foreground leading-tight">Site Locations</div>
                    <div className="text-[9px] text-muted-foreground leading-tight">Configured coordinates · not live GPS</div>
                  </div>
                </div>

                {/* Floating insight card */}
                <div className="absolute bottom-4 left-4 right-4 bg-card/95 backdrop-blur-sm border border-border rounded-xl shadow-lg p-4 z-[1000]">
                  {/* Row 1: ID + Status + Alarms + Button */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${unit?.status === 'Running' ? 'bg-green-500 animate-pulse' : unit?.status === 'Standby' ? 'bg-blue-500' : 'bg-amber-500'}`} />
                      <div>
                        <div className="text-[14px] font-bold text-foreground">{unit?.id}</div>
                        <div className="text-[11px] text-muted-foreground">{unit?.site}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {unit?.activeAlarms.length > 0 && (
                        <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-destructive/10 text-destructive">
                          <AlertTriangle size={12} />
                          <span className="text-[11px] font-semibold">{unit.activeAlarms.length} Alarm{unit.activeAlarms.length > 1 ? 's' : ''}</span>
                        </div>
                      )}
                      <button
                        onClick={() => setShowDetail(true)}
                        className="ml-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90 transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  </div>

                  {/* Row 2: Key insight KPIs */}
                  <div className="grid grid-cols-6 gap-3">
                    {/* Load */}
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/50">
                      <Zap size={14} style={{ color: getLoadColor(unit?.engineLoad || 0) }} />
                      <div>
                        <div className="text-[9px] text-muted-foreground uppercase tracking-wider">Load</div>
                        <div className="text-[14px] font-semibold text-foreground">{unit?.engineLoad}%</div>
                      </div>
                    </div>

                    {/* Power */}
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/50">
                      <Zap size={14} className="text-primary" />
                      <div>
                        <div className="text-[9px] text-muted-foreground uppercase tracking-wider">Power</div>
                        <div className="text-[14px] font-semibold text-foreground">{unit?.powerKW} kW</div>
                      </div>
                    </div>

                    {/* Fuel */}
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/50">
                      <Fuel size={14} style={{ color: getFuelColor(unit?.fuelPct || 0) }} />
                      <div>
                        <div className="text-[9px] text-muted-foreground uppercase tracking-wider">Fuel</div>
                        <div className="text-[14px] font-semibold" style={{ color: getFuelColor(unit?.fuelPct || 0) }}>{unit?.fuelPct}%</div>
                      </div>
                    </div>

                    {/* Coolant */}
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/50">
                      <Thermometer size={14} style={{ color: getCoolantColor(unit?.coolantTemp || 0) }} />
                      <div>
                        <div className="text-[9px] text-muted-foreground uppercase tracking-wider">Coolant</div>
                        <div className="text-[14px] font-semibold" style={{ color: getCoolantColor(unit?.coolantTemp || 0) }}>{unit?.coolantTemp}°C</div>
                      </div>
                    </div>

                    {/* Runtime */}
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/50">
                      <Clock size={14} className="text-muted-foreground" />
                      <div>
                        <div className="text-[9px] text-muted-foreground uppercase tracking-wider">Hours</div>
                        <div className="text-[14px] font-semibold text-foreground">{unit?.runHours?.toLocaleString()}</div>
                      </div>
                    </div>

                    {/* Frequency */}
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/50">
                      <Zap size={14} className="text-muted-foreground" />
                      <div>
                        <div className="text-[9px] text-muted-foreground uppercase tracking-wider">Freq</div>
                        <div className="text-[14px] font-semibold text-foreground">{unit?.frequency} Hz</div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="absolute inset-0 z-[2000] bg-background overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted)) transparent' }}>
                <div className="p-6">
                  <GensetDetailView unit={unit} onBack={() => setShowDetail(false)} />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
