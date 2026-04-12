import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer,
  BarChart, Bar } from 'recharts';
import { loadProfileData, weeklyEnergyData } from '@/data/gensets';

const chartTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 12,
  fontSize: 12,
  color: 'hsl(var(--foreground))',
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
        <span className="w-4 h-0.5 rounded-full bg-primary inline-block" /> Active load (kW)
      </span>
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="w-4 h-0.5 rounded-full inline-block bg-destructive" style={{ borderTop: '1px dashed hsl(var(--destructive))' }} /> Rated max
      </span>
    </div>
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={loadProfileData}>
        <defs>
          <linearGradient id="loadGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="hour" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false}
          interval={1} tickFormatter={(v: string) => v.split(':')[0] + ':00'} />
        <YAxis domain={[0, 300]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
        <Tooltip contentStyle={chartTooltipStyle} />
        <ReferenceLine y={250} stroke="hsl(var(--destructive))" strokeDasharray="5 5" strokeWidth={1}
          label={{ value: 'Rated max 250 kW', position: 'right', fill: 'hsl(var(--destructive))', fontSize: 10 }} />
        <Area type="monotone" dataKey="kw" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#loadGrad)"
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
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
        <Tooltip contentStyle={chartTooltipStyle} />
        <Bar dataKey="kwh" fill="hsl(var(--primary))" opacity={0.75} radius={[5, 5, 0, 0]} animationDuration={1000} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);
