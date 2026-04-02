import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, ReferenceLine, ComposedChart, Line } from 'recharts';
import { gensets } from '@/data/gensets';

const chartTooltipStyle = {
  backgroundColor: '#1E2435',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 12,
  fontSize: 12,
  color: 'white',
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
  { day: 'Mon', consumed: 890, refilled: 0, cost: 267000 },
  { day: 'Tue', consumed: 1020, refilled: 2000, cost: 306000 },
  { day: 'Wed', consumed: 780, refilled: 0, cost: 234000 },
  { day: 'Thu', consumed: 1150, refilled: 1500, cost: 345000 },
  { day: 'Fri', consumed: 960, refilled: 0, cost: 288000 },
  { day: 'Sat', consumed: 1080, refilled: 0, cost: 324000 },
  { day: 'Sun', consumed: 1200, refilled: 2500, cost: 360000 },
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
        <span className="w-3 h-1.5 rounded-full bg-teal inline-block" /> GEN-101
      </span>
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="w-3 h-1.5 rounded-full inline-block" style={{ background: '#378ADD' }} /> GEN-412
      </span>
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="w-3 h-1.5 rounded-full inline-block" style={{ background: '#F5A623', opacity: 0.5 }} /> Fleet total
      </span>
    </div>
    <ResponsiveContainer width="100%" height={220}>
      <ComposedChart data={fleetConsumptionData}>
        <defs>
          <linearGradient id="fuelGrad101" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00C896" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#00C896" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="fuelGrad412" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#378ADD" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#378ADD" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis dataKey="hour" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} interval={3} />
        <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} width={30}
          label={{ value: 'L/hr', angle: -90, position: 'insideLeft', fill: 'rgba(255,255,255,0.25)', fontSize: 10 }} />
        <Tooltip contentStyle={chartTooltipStyle} />
        <Area type="monotone" dataKey="GEN-101" stackId="1" stroke="#00C896" strokeWidth={1.5} fill="url(#fuelGrad101)" animationDuration={1000} />
        <Area type="monotone" dataKey="GEN-412" stackId="1" stroke="#378ADD" strokeWidth={1.5} fill="url(#fuelGrad412)" animationDuration={1000} />
        <Line type="monotone" dataKey="total" stroke="#F5A623" strokeWidth={1.5} strokeDasharray="4 3" dot={false} animationDuration={1000} />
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
        <div className="text-[11px] text-muted-foreground">PKR {(totalWeekCost / 1000).toFixed(0)}k spent</div>
      </div>
    </div>
    <div className="flex items-center gap-4 mb-3">
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="w-3 h-1.5 rounded-full inline-block" style={{ background: '#EF4444', opacity: 0.7 }} /> Consumed
      </span>
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="w-3 h-1.5 rounded-full inline-block bg-teal" /> Refilled
      </span>
    </div>
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={weeklyFuelData} barGap={2}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} width={40} />
        <Tooltip contentStyle={chartTooltipStyle} />
        <Bar dataKey="consumed" name="Consumed (L)" fill="#EF4444" opacity={0.6} radius={[4, 4, 0, 0]} animationDuration={1000} />
        <Bar dataKey="refilled" name="Refilled (L)" fill="#00C896" opacity={0.7} radius={[4, 4, 0, 0]} animationDuration={1000} />
      </BarChart>
    </ResponsiveContainer>

    {/* Summary tiles */}
    <div className="grid grid-cols-3 gap-2 mt-4">
      <div className="card-inner p-3 text-center">
        <div className="text-[9px] text-muted-foreground">Total consumed</div>
        <div className="text-[14px] font-medium" style={{ color: '#EF4444' }}>{totalWeekConsumed.toLocaleString()} L</div>
      </div>
      <div className="card-inner p-3 text-center">
        <div className="text-[9px] text-muted-foreground">Total refilled</div>
        <div className="text-[14px] font-medium text-teal">{totalWeekRefilled.toLocaleString()} L</div>
      </div>
      <div className="card-inner p-3 text-center">
        <div className="text-[9px] text-muted-foreground">Net fuel balance</div>
        <div className="text-[14px] font-medium" style={{ color: totalWeekRefilled - totalWeekConsumed >= 0 ? '#00C896' : '#EF4444' }}>
          {totalWeekRefilled - totalWeekConsumed >= 0 ? '+' : ''}{(totalWeekRefilled - totalWeekConsumed).toLocaleString()} L
        </div>
      </div>
    </div>
  </div>
);
