import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, ComposedChart, Line, ReferenceLine, Legend } from 'recharts';
import { DollarSign, TrendingUp, TrendingDown, Target, AlertTriangle, Fuel, BarChart3 } from 'lucide-react';
import { useCurrency } from '@/contexts/CurrencyContext';

// Monthly budget vs actual (last 6 months)
const monthlyBudgetData = [
  { month: 'Aug', budget: 3035, actual: 2900 },
  { month: 'Sep', budget: 3035, actual: 3139 },
  { month: 'Oct', budget: 3214, actual: 3300 },
  { month: 'Nov', budget: 3214, actual: 3096 },
  { month: 'Dec', budget: 3393, actual: 3636 },
  { month: 'Jan', budget: 3393, actual: 3364 },
];

// Cost per kWh trend (weekly over 8 weeks)
const costPerKwhData = [
  { week: 'W48', costPerKwh: 0.065, fuelPrice: 1.02 },
  { week: 'W49', costPerKwh: 0.064, fuelPrice: 1.03 },
  { week: 'W50', costPerKwh: 0.068, fuelPrice: 1.04 },
  { week: 'W51', costPerKwh: 0.066, fuelPrice: 1.05 },
  { week: 'W52', costPerKwh: 0.068, fuelPrice: 1.06 },
  { week: 'W1', costPerKwh: 0.069, fuelPrice: 1.07 },
  { week: 'W2', costPerKwh: 0.071, fuelPrice: 1.07 },
  { week: 'W3', costPerKwh: 0.069, fuelPrice: 1.07 },
];

// Daily cost breakdown for current month (first 15 days)
const dailyCostData = Array.from({ length: 15 }, (_, i) => ({
  day: `${i + 1}`,
  cost: Math.round(100 + Math.random() * 43),
  litres: Math.round(93 + Math.random() * 40),
}));

const currentMonthSpend = dailyCostData.reduce((s, d) => s + d.cost, 0);
const currentMonthBudget = 3393;
const daysInMonth = 31;
const daysPassed = 15;
const projectedMonthly = Math.round((currentMonthSpend / daysPassed) * daysInMonth);
const projectedVariance = projectedMonthly - currentMonthBudget;
const projectedVariancePct = ((projectedVariance / currentMonthBudget) * 100).toFixed(1);
const avgDailyCost = Math.round(currentMonthSpend / daysPassed);
const currentCostPerKwh = costPerKwhData[costPerKwhData.length - 1].costPerKwh;
const prevCostPerKwh = costPerKwhData[costPerKwhData.length - 2].costPerKwh;
const costTrend = currentCostPerKwh - prevCostPerKwh;

const lastMonthActual = monthlyBudgetData[monthlyBudgetData.length - 1].actual;
const overBudgetMonths = monthlyBudgetData.filter(m => m.actual > m.budget).length;

const chartTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 12,
  fontSize: 12,
  color: 'hsl(var(--foreground))',
};

const FuelCostAnalytics = () => {
  const { currencySymbol, fuelPrice } = useCurrency();
  return (
  <div className="space-y-4 animate-fade-up" style={{ animationDelay: '350ms' }}>
    {/* Header */}
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-warning/15">
        <DollarSign size={18} className="text-warning" />
      </div>
      <div>
        <div className="text-[15px] font-medium text-foreground">Fuel cost analytics</div>
        <div className="text-[11px] text-muted-foreground">Budget tracking, cost trends, and projections</div>
      </div>
    </div>

    {/* KPI row — 6 cards */}
    <div className="grid grid-cols-6 gap-3">
      {[
        {
          label: 'MTD spend', value: `${currencySymbol} ${currentMonthSpend.toLocaleString()}`,
          sub: `of ${currencySymbol} ${currentMonthBudget.toLocaleString()} budget`,
          color: currentMonthSpend > currentMonthBudget * (daysPassed / daysInMonth) * 1.1 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
          icon: DollarSign,
          progress: (currentMonthSpend / currentMonthBudget) * 100,
        },
        {
          label: 'Projected month', value: `${currencySymbol} ${projectedMonthly.toLocaleString()}`,
          sub: projectedVariance > 0 ? `${projectedVariancePct}% over budget` : `${Math.abs(Number(projectedVariancePct))}% under`,
          color: projectedVariance > 0 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))',
          icon: Target,
        },
        {
          label: 'Avg daily cost', value: `${currencySymbol} ${avgDailyCost.toLocaleString()}`,
          sub: `${daysPassed} days tracked`,
          color: 'hsl(var(--purple))',
          icon: BarChart3,
        },
        {
          label: 'Cost per kWh', value: `${currencySymbol} ${currentCostPerKwh.toFixed(3)}`,
          sub: costTrend > 0 ? `↑ ${currencySymbol} ${costTrend.toFixed(3)} vs last week` : `↓ ${currencySymbol} ${Math.abs(costTrend).toFixed(3)} vs last week`,
          color: costTrend > 0 ? 'hsl(var(--warning))' : 'hsl(var(--primary))',
          icon: costTrend > 0 ? TrendingUp : TrendingDown,
        },
        {
          label: 'Fuel rate', value: `${currencySymbol} ${fuelPrice}/L`,
          sub: 'Current procurement rate',
          color: 'hsl(var(--purple))',
          icon: Fuel,
        },
        {
          label: 'Budget overruns', value: `${overBudgetMonths} of 6`,
          sub: overBudgetMonths >= 3 ? 'Review required' : 'Acceptable range',
          color: overBudgetMonths >= 3 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))',
          icon: AlertTriangle,
        },
      ].map((c, i) => (
        <div key={i} className="card-surface p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: `${c.color}15` }}>
              <c.icon size={12} style={{ color: c.color }} />
            </div>
            <span className="text-[9px] text-muted-foreground uppercase tracking-wider">{c.label}</span>
          </div>
          <div className="text-[18px] font-medium" style={{ color: c.color }}>{c.value}</div>
          {c.progress !== undefined && (
            <div className="w-full h-1.5 rounded-full mt-1.5 mb-1 bg-muted">
              <div className="h-full rounded-full" style={{ width: `${Math.min(c.progress, 100)}%`, background: c.color, transition: 'width 1s' }} />
            </div>
          )}
          <div className="text-[10px] text-muted-foreground mt-1">{c.sub}</div>
        </div>
      ))}
    </div>

    {/* Charts row */}
    <div className="grid grid-cols-3 gap-4">
      {/* Budget vs Actual — 6 months */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[13px] font-medium text-foreground">Budget vs. actual</div>
            <div className="text-[11px] text-muted-foreground">Last 6 months</div>
          </div>
        </div>
        <div className="flex items-center gap-3 mb-3">
          <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="w-3 h-1.5 rounded-full inline-block bg-info" /> Budget
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="w-3 h-1.5 rounded-full inline-block bg-warning" /> Actual
          </span>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyBudgetData} barGap={2}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }} axisLine={false} tickLine={false} width={45}
              tickFormatter={(v: number) => `${currencySymbol}${v.toLocaleString()}`} />
            <Tooltip contentStyle={chartTooltipStyle}
              formatter={(value: number) => [`${currencySymbol} ${value.toLocaleString()}`, '']} />
            <Bar dataKey="budget" name="Budget" fill="hsl(var(--info))" opacity={0.4} radius={[3, 3, 0, 0]} />
            <Bar dataKey="actual" name="Actual" fill="hsl(var(--warning))" opacity={0.75} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        {/* Over/under badges */}
        <div className="flex gap-1.5 mt-3 flex-wrap">
          {monthlyBudgetData.map(m => {
            const over = m.actual > m.budget;
            return (
              <span key={m.month} className={`px-2 py-0.5 rounded-full text-[9px] font-medium ${over ? 'bg-destructive/15 text-destructive' : 'bg-primary/15 text-primary'}`}>
                {m.month}: {over ? '+' : ''}{(((m.actual - m.budget) / m.budget) * 100).toFixed(1)}%
              </span>
            );
          })}
        </div>
      </div>

      {/* Cost per kWh trend */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[13px] font-medium text-foreground">Cost per kWh trend</div>
            <div className="text-[11px] text-muted-foreground">8-week rolling · {currencySymbol}/kWh</div>
          </div>
          <div className="text-right">
            <div className="text-[18px] font-medium" style={{ color: costTrend > 0 ? 'hsl(var(--warning))' : 'hsl(var(--primary))' }}>
              {currencySymbol} {currentCostPerKwh.toFixed(3)}
            </div>
            <div className="text-[10px] text-muted-foreground">per kWh</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <ComposedChart data={costPerKwhData}>
            <defs>
              <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--warning))" stopOpacity={0.2} />
                <stop offset="100%" stopColor="hsl(var(--warning))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="week" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" domain={[0.05, 0.08]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} width={40} />
            <YAxis yAxisId="right" orientation="right" domain={[0.95, 1.15]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }} axisLine={false} tickLine={false} width={35} />
            <Tooltip contentStyle={chartTooltipStyle} />
            <ReferenceLine yAxisId="left" y={0.065} stroke="hsl(var(--primary) / 0.3)" strokeDasharray="4 3"
              label={{ value: `Target: ${currencySymbol}0.065`, fill: 'hsl(var(--muted-foreground))', fontSize: 9, position: 'left' }} />
            <Area yAxisId="left" type="monotone" dataKey="costPerKwh" name="Cost/kWh" stroke="hsl(var(--warning))" strokeWidth={2} fill="url(#costGrad)" animationDuration={1000} />
            <Line yAxisId="right" type="monotone" dataKey="fuelPrice" name="Fuel price/L" stroke="hsl(var(--purple))" strokeWidth={1.5} strokeDasharray="4 3" dot={false} animationDuration={1000} />
          </ComposedChart>
        </ResponsiveContainer>
        <div className="flex items-center gap-3 mt-2">
          <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="w-3 h-0.5 rounded-full inline-block bg-warning" /> {currencySymbol}/kWh
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="w-3 h-0.5 rounded-full inline-block bg-purple" style={{ borderTop: '1px dashed hsl(var(--purple))' }} /> Fuel price/L
          </span>
        </div>
      </div>

      {/* Daily cost — current month */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[13px] font-medium text-foreground">Daily fuel cost</div>
            <div className="text-[11px] text-muted-foreground">January 2025 · {daysPassed} of {daysInMonth} days</div>
          </div>
          <div className="text-right">
            <div className="text-[18px] font-medium text-foreground">{currencySymbol} {avgDailyCost.toLocaleString()}</div>
            <div className="text-[10px] text-muted-foreground">avg/day</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={dailyCostData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }} axisLine={false} tickLine={false} width={40}
              tickFormatter={(v: number) => `${currencySymbol}${v}`} />
            <Tooltip contentStyle={chartTooltipStyle}
              formatter={(value: number, name: string) => [name === 'cost' ? `${currencySymbol} ${value.toLocaleString()}` : `${value} L`, name === 'cost' ? 'Cost' : 'Litres']} />
            <ReferenceLine y={currentMonthBudget / daysInMonth} stroke="hsl(var(--destructive) / 0.4)" strokeDasharray="4 3"
              label={{ value: 'Budget/day', fill: 'hsl(var(--muted-foreground))', fontSize: 9, position: 'right' }} />
            <Bar dataKey="cost" name="cost" fill="hsl(var(--primary))" opacity={0.6} radius={[3, 3, 0, 0]} animationDuration={1000} />
          </BarChart>
        </ResponsiveContainer>

        {/* Projected month summary */}
        <div className={`mt-3 p-3 rounded-lg ${projectedVariance > 0 ? 'bg-destructive/10 border border-destructive/20' : 'bg-primary/10 border border-primary/20'}`}>
          <div className="flex items-center gap-2 mb-1">
            <Target size={12} className={projectedVariance > 0 ? 'text-destructive' : 'text-primary'} />
            <span className={`text-[11px] font-medium ${projectedVariance > 0 ? 'text-destructive' : 'text-primary'}`}>
              Projected: {currencySymbol} {projectedMonthly.toLocaleString()}
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground">
            {projectedVariance > 0
              ? `${projectedVariancePct}% over budget — review consumption patterns`
              : `${Math.abs(Number(projectedVariancePct))}% under budget — on track`}
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};

export default FuelCostAnalytics;
