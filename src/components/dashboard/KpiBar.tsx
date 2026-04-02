import { gensets } from '@/data/gensets';

const KpiBar = () => {
  const running = gensets.filter(g => g.status === 'Running');
  const standby = gensets.filter(g => g.status === 'Standby');
  const service = gensets.filter(g => g.status === 'Service');
  const totalLoad = running.reduce((s, g) => s + g.powerKW, 0);
  const avgFuel = Math.round(gensets.reduce((s, g) => s + g.fuelPct, 0) / gensets.length);
  const lowestFuel = gensets.reduce((a, b) => a.fuelPct < b.fuelPct ? a : b);
  const nextService = gensets.reduce((a, b) => a.hoursToService < b.hoursToService ? a : b);

  const cards = [
    {
      label: 'Fleet status', value: `${running.length} Running`, color: '#00C896',
      subtitle: `${standby.length} standby · ${service.length} in service`
    },
    {
      label: 'Active alarms', value: '1 Warning', color: '#F5A623',
      subtitle: '0 critical faults'
    },
    {
      label: 'Total load output', value: `${totalLoad} kW`, color: '#00C896',
      subtitle: running.map(g => g.id).join(' + ') + ' on load'
    },
    {
      label: 'Avg. fuel level', value: `${avgFuel}%`, color: '#F5A623',
      subtitle: `${lowestFuel.id} critical: ${lowestFuel.fuelPct}%`,
      subtitleColor: '#EF4444',
      progress: avgFuel,
    },
    {
      label: 'Next service', value: nextService.id, color: '#EF4444',
      subtitle: 'Overdue · Action required', subtitleColor: '#EF4444'
    },
  ];

  return (
    <div className="grid grid-cols-5 gap-4">
      {cards.map((c, i) => (
        <div key={i} className="card-surface p-5 flex gap-3 animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
          <div className="w-[3px] rounded-full self-stretch" style={{ background: c.color }} />
          <div className="flex-1 min-w-0">
            <div className="label-upper mb-2">{c.label}</div>
            <div className="text-[22px] font-medium" style={{ color: c.color }}>{c.value}</div>
            {c.progress !== undefined && (
              <div className="w-full h-1.5 rounded-full mt-2" style={{ background: 'rgba(255,255,255,0.08)' }}>
                <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${c.progress}%`, background: c.color }} />
              </div>
            )}
            <div className="text-[12px] mt-1.5" style={{ color: c.subtitleColor || 'hsl(215 15% 55%)' }}>{c.subtitle}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default KpiBar;
