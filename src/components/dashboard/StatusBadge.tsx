interface StatusBadgeProps {
  status: 'Running' | 'Standby' | 'Service' | 'Active' | 'Cleared' | 'Info' | 'Normal' | 'Lagging' | 'Service due';
  pulse?: boolean;
}

const statusStyles: Record<string, { bg: string; color: string }> = {
  Running: { bg: 'hsl(var(--primary) / 0.15)', color: 'hsl(var(--primary))' },
  Normal: { bg: 'hsl(var(--primary) / 0.15)', color: 'hsl(var(--primary))' },
  Cleared: { bg: 'hsl(var(--primary) / 0.15)', color: 'hsl(var(--primary))' },
  Standby: { bg: 'hsl(var(--warning) / 0.15)', color: 'hsl(var(--warning))' },
  'Service due': { bg: 'hsl(var(--warning) / 0.15)', color: 'hsl(var(--warning))' },
  Active: { bg: 'hsl(var(--warning) / 0.15)', color: 'hsl(var(--warning))' },
  Service: { bg: 'hsl(var(--destructive) / 0.15)', color: 'hsl(var(--destructive))' },
  Info: { bg: 'hsl(var(--info) / 0.15)', color: 'hsl(var(--info))' },
  Lagging: { bg: 'hsl(var(--info) / 0.15)', color: 'hsl(var(--info))' },
};

const StatusBadge = ({ status, pulse = false }: StatusBadgeProps) => {
  const style = statusStyles[status] || statusStyles.Info;
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
      style={{ background: style.bg, color: style.color }}>
      {pulse && <span className="w-1.5 h-1.5 rounded-full animate-pulse-dot" style={{ background: style.color }} />}
      {status}
    </span>
  );
};

export default StatusBadge;
