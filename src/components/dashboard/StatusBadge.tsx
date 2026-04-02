interface StatusBadgeProps {
  status: 'Running' | 'Standby' | 'Service' | 'Active' | 'Cleared' | 'Info' | 'Normal' | 'Lagging' | 'Service due';
  pulse?: boolean;
}

const statusStyles: Record<string, { bg: string; color: string }> = {
  Running: { bg: 'rgba(0,200,150,0.15)', color: '#00C896' },
  Normal: { bg: 'rgba(0,200,150,0.15)', color: '#00C896' },
  Cleared: { bg: 'rgba(0,200,150,0.15)', color: '#00C896' },
  Standby: { bg: 'rgba(245,166,35,0.15)', color: '#F5A623' },
  'Service due': { bg: 'rgba(245,166,35,0.15)', color: '#F5A623' },
  Active: { bg: 'rgba(245,166,35,0.15)', color: '#F5A623' },
  Service: { bg: 'rgba(239,68,68,0.15)', color: '#EF4444' },
  Info: { bg: 'rgba(55,138,221,0.15)', color: '#378ADD' },
  Lagging: { bg: 'rgba(55,138,221,0.15)', color: '#378ADD' },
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
