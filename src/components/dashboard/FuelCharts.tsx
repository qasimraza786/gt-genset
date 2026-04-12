import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, ReferenceLine, ComposedChart, Line } from 'recharts';
import { gensets } from '@/data/gensets';

const chartTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 12,
  fontSize: 12,
  color: 'hsl(var(--foreground))',
};

// Fuel consumption comparison across fleet — hourly for today
const fleetConsumptionData = Array.from({ length: 24 }, (_, h) => {
  const hour = `${String(h).padStart(2, '0')}:00`;
  const gen101 = gensets[0].status === 'Running' ? Math.round(35 + Math.random() * 8) : 0;
  const gen412 = gensets[3].status === 'Running' ? Math.round(25 + Math.random() * 6) : 0;
  return { hour, 'GEN-101': gen101, 'GEN-412': gen412, total: gen101 + gen412 };
});

// Weekly fuel summary
const weeklyFuelData = [
  { day: 'Mon', consumed: 890, refilled: 0, cost: 952 },
  { day: 'Tue', consumed: 1020, refilled: 2000, cost: 1091 },
  { day: 'Wed', consumed: 780, refilled: 0, cost: 835 },
  { day: 'Thu', consumed: 1150, refilled: 1500, cost: 1231 },
  { day: 'Fri', consumed: 960, refilled: 0, cost: 1027 },
  { day: 'Sat', consumed: 1080, refilled: 0, cost: 1156 },
  { day: 'Sun', consumed: 1200, refilled: 2500, cost: 1284 },
];

const totalWeekConsumed = weeklyFuelData.reduce((s, d) => s + d.consumed, 0);
const totalWeekCost = weeklyFuelData.reduce((s, d) => s + d.cost, 0);
const totalWeekRefilled = weeklyFuelData.reduce((s, d) => s + d.refilled, 0);

export const FleetFuelConsumptionChart = () => (
  <div className="card-surface p-5 animate-fade-up" style={{ animationDelay: '400ms' }}>
    <div className="flex items-center justify-between mb-4">
      <div>
        <div className="text-[13px] font-medium text-foreground">Hourly fuel consumption — Today</div>
        <div className="text-[11px] text-muted-foreground">Per-unit breakdown · Running units only</div>
      </div>
      <div className="text-right">
        <div className="text-[20px] font-medium text-foreground">
          {fleetConsumptionData.reduce((s, d) => s + d.total, 0).toLocaleString()} L
        </div>
        <div className="text-[11px] text-muted-foreground">consumed today</div>
      </div>
    </div>
    <div className="flex items-center gap-4 mb-3">
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="w-3 h-1.5 rounded-full bg-primary inline-block" /> GEN-101
      </span>
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="w-3 h-1.5 rounded-full inline-block bg-info" /> GEN-412
      </span>
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="w-3 h-1.5 rounded-full inline-block bg-warning" style={{ opacity: 0.5 }} /> Fleet total
      </span>
    </div>
    <ResponsiveContainer width="100%" height={220}>
      <ComposedChart data={fleetConsumptionData}>
        <defs>
          <linearGradient id="fuelGrad101" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="fuelGrad412" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--info))" stopOpacity={0.3} />
            <stop offset="100%" stopColor="hsl(var(--info))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="hour" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} interval={3} />
        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={30}
          label={{ value: 'L/hr', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
        <Tooltip contentStyle={chartTooltipStyle} />
        <Area type="monotone" dataKey="GEN-101" stackId="1" stroke="hsl(var(--primary))" strokeWidth={1.5} fill="url(#fuelGrad101)" animationDuration={1000} />
        <Area type="monotone" dataKey="GEN-412" stackId="1" stroke="hsl(var(--info))" strokeWidth={1.5} fill="url(#fuelGrad412)" animationDuration={1000} />
        <Line type="monotone" dataKey="total" stroke="hsl(var(--warning))" strokeWidth={1.5} strokeDasharray="4 3" dot={false} animationDuration={1000} />
      </ComposedChart>
    </ResponsiveContainer>
  </div>
);

export const WeeklyFuelSummaryChart = () => (
  <div className="card-surface p-5 animate-fade-up" style={{ animationDelay: '460ms' }}>
    <div className="flex items-center justify-between mb-4">
      <div>
        <div className="text-[13px] font-medium text-foreground">Weekly fuel summary</div>
        <div className="text-[11px] text-muted-foreground">Consumed vs. refilled · 7 days</div>
      </div>
      <div className="text-right">
        <div className="text-[20px] font-medium text-foreground">{totalWeekConsumed.toLocaleString()} L</div>
        <div className="text-[11px] text-muted-foreground">${`$${totalWeekCost.toLocaleString()}`} spent</div>
      </div>
    </div>
    <div className="flex items-center gap-4 mb-3">
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="w-3 h-1.5 rounded-full inline-block bg-destructive" style={{ opacity: 0.7 }} /> Consumed
      </span>
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="w-3 h-1.5 rounded-full inline-block bg-primary" /> Refilled
      </span>
    </div>
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={weeklyFuelData} barGap={2}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={40} />
        <Tooltip contentStyle={chartTooltipStyle} />
        <Bar dataKey="consumed" name="Consumed (L)" fill="hsl(var(--destructive))" opacity={0.6} radius={[4, 4, 0, 0]} animationDuration={1000} />
        <Bar dataKey="refilled" name="Refilled (L)" fill="hsl(var(--primary))" opacity={0.7} radius={[4, 4, 0, 0]} animationDuration={1000} />
      </BarChart>
    </ResponsiveContainer>

    {/* Summary tiles */}
    <div className="grid grid-cols-3 gap-2 mt-4">
      <div className="card-inner p-3 text-center">
        <div className="text-[9px] text-muted-foreground">Total consumed</div>
        <div className="text-[14px] font-medium text-destructive">{totalWeekConsumed.toLocaleString()} L</div>
      </div>
      <div className="card-inner p-3 text-center">
        <div className="text-[9px] text-muted-foreground">Total refilled</div>
        <div className="text-[14px] font-medium text-primary">{totalWeekRefilled.toLocaleString()} L</div>
      </div>
      <div className="card-inner p-3 text-center">
        <div className="text-[9px] text-muted-foreground">Net fuel balance</div>
        <div className="text-[14px] font-medium" style={{ color: totalWeekRefilled - totalWeekConsumed >= 0 ? 'hsl(var(--primary))' : 'hsl(var(--destructive))' }}>
          {totalWeekRefilled - totalWeekConsumed >= 0 ? '+' : ''}{(totalWeekRefilled - totalWeekConsumed).toLocaleString()} L
        </div>
      </div>
    </div>
  </div>
);
