import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer,
  BarChart, Bar } from 'recharts';
import { loadProfileData, weeklyEnergyData } from '@/data/gensets';

const chartTooltipStyle = {
  backgroundColor: '#1E2435',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 12,
  fontSize: 12,
  color: 'white',
};

export const LoadProfileChart = () => (
  <div className="card-surface p-5 animate-fade-up" style={{ animationDelay: '580ms' }}>
    <div className="flex items-center justify-between mb-4">
      <div>
        <div className="text-[13px] font-medium text-foreground">24-hour load profile · GEN-101</div>
        <div className="text-[11px] text-muted-foreground">Karachi Plant</div>
      </div>
      <div className="text-[22px] font-medium text-foreground">186 kW</div>
    </div>
    <div className="flex items-center gap-4 mb-3">
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="w-4 h-0.5 rounded-full bg-teal inline-block" /> Active load (kW)
      </span>
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="w-4 h-0.5 rounded-full inline-block" style={{ background: '#EF4444', borderTop: '1px dashed #EF4444' }} /> Rated max
      </span>
    </div>
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={loadProfileData}>
        <defs>
          <linearGradient id="loadGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(0,200,150,0.25)" />
            <stop offset="100%" stopColor="rgba(0,200,150,0)" />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis dataKey="hour" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false}
          interval={1} tickFormatter={(v: string) => v.split(':')[0] + ':00'} />
        <YAxis domain={[0, 300]} tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
        <Tooltip contentStyle={chartTooltipStyle} />
        <ReferenceLine y={250} stroke="#EF4444" strokeDasharray="5 5" strokeWidth={1}
          label={{ value: 'Rated max 250 kW', position: 'right', fill: '#EF4444', fontSize: 10 }} />
        <Area type="monotone" dataKey="kw" stroke="#00C896" strokeWidth={2} fill="url(#loadGrad)"
          animationDuration={1000} />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

export const WeeklyEnergyChart = () => (
  <div className="card-surface p-5 animate-fade-up" style={{ animationDelay: '640ms' }}>
    <div className="flex items-center justify-between mb-4">
      <div>
        <div className="text-[13px] font-medium text-foreground">Weekly energy output</div>
        <div className="text-[11px] text-muted-foreground">Fleet total · This week</div>
      </div>
      <div className="text-[22px] font-medium text-foreground">1,900 kWh</div>
    </div>
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={weeklyEnergyData}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
        <Tooltip contentStyle={chartTooltipStyle} />
        <Bar dataKey="kwh" fill="#00C896" opacity={0.75} radius={[5, 5, 0, 0]} animationDuration={1000} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);
