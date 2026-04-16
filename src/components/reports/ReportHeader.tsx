import { TrendingUp, TrendingDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Props {
  headline: string;
  unit?: string;
  delta?: number;
  outliers?: { id: string; label: string }[];
}

export default function ReportHeader({ headline, unit, delta, outliers }: Props) {
  const navigate = useNavigate();
  const isPositive = delta !== undefined && delta >= 0;

  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-1">
      <div className="flex items-baseline gap-3">
        <span className="text-[48px] font-bold text-foreground leading-none tracking-tight">{headline}</span>
        {unit && <span className="text-[16px] text-muted-foreground font-medium">{unit}</span>}
      </div>
      {delta !== undefined && (
        <div className="flex items-center gap-1.5">
          {isPositive ? (
            <TrendingUp size={16} className="text-primary" />
          ) : (
            <TrendingDown size={16} className="text-destructive" />
          )}
          <span className={`text-[14px] font-semibold ${isPositive ? 'text-primary' : 'text-destructive'}`}>
            {isPositive ? '+' : ''}{delta.toFixed(1)}%
          </span>
          <span className="text-[12px] text-muted-foreground ml-1">vs previous period</span>
        </div>
      )}
      {outliers && outliers.length > 0 && (
        <div className="text-[12px] text-muted-foreground">
          Top outliers:{' '}
          {outliers.map((o, i) => (
            <span key={o.id}>
              <button onClick={() => navigate(`/reports/asset/${o.id}`)}
                className="text-primary hover:underline font-medium">{o.id}</button>
              {i < outliers.length - 1 && ', '}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
