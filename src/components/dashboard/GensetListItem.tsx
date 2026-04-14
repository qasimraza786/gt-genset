import { GensetUnit } from '@/data/gensets';
import StatusBadge from './StatusBadge';
import { Calendar, Clock, Zap, Fuel, MapPin, Settings, BarChart3 } from 'lucide-react';

interface GensetListItemProps {
  unit: GensetUnit;
  isActive: boolean;
  onClick: () => void;
  onViewDetails?: () => void;
}

const GensetListItem = ({ unit, isActive, onClick, onViewDetails }: GensetListItemProps) => {
  const isRunning = unit.status === 'Running';

  return (
    <div
      onClick={onClick}
      className={`cursor-pointer transition-all duration-200 border-b border-border last:border-0 ${
        isActive
          ? 'bg-primary/5 border-l-[3px] border-l-primary'
          : 'hover:bg-secondary/30 border-l-[3px] border-l-transparent'
      }`}
    >
      <div className="p-4">
        {/* Header — ID + Engine + icons */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-secondary/60 flex items-center justify-center">
              <Settings size={18} className="text-primary" />
            </div>
            <div>
              <div className="text-[15px] font-bold text-foreground">{unit.id}</div>
              <div className="text-[11px] text-muted-foreground">{unit.engine}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-1.5 rounded-md hover:bg-secondary/50 text-muted-foreground">
              <Settings size={14} />
            </button>
            <button className="p-1.5 rounded-md hover:bg-secondary/50 text-muted-foreground">
              <BarChart3 size={14} />
            </button>
          </div>
        </div>

        {/* Data grid — 2×2 like reference */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-3">
          <div className="flex items-start gap-2">
            <Calendar size={13} className="text-destructive mt-0.5 shrink-0" />
            <div>
              <div className="text-[10px] text-muted-foreground font-medium">LU</div>
              <div className="text-[12px] font-medium text-foreground">{unit.lastUpdate}</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Zap size={13} className="text-primary mt-0.5 shrink-0" />
            <div>
              <div className="text-[10px] text-muted-foreground font-medium">POWER</div>
              <div className="text-[12px] font-medium text-foreground">
                {isRunning ? `${unit.powerKW} kW` : '0 kW'}
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Clock size={13} className="text-primary mt-0.5 shrink-0" />
            <div>
              <div className="text-[10px] text-muted-foreground font-medium">Since</div>
              <div className="text-[12px] font-medium text-foreground">{unit.since}</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Fuel size={13} className="text-destructive mt-0.5 shrink-0" />
            <div>
              <div className="text-[10px] text-muted-foreground font-medium">FUEL</div>
              <div className="text-[12px] font-medium text-foreground">{unit.fuelPct}%</div>
            </div>
          </div>
        </div>

        {/* Site / POI + View Details */}
        <div className="mt-3 pt-2 border-t border-border/50 flex items-end justify-between">
          <div className="flex items-start gap-2">
            <MapPin size={13} className="text-destructive mt-0.5 shrink-0" />
            <div>
              <div className="text-[10px] text-muted-foreground font-medium">Address</div>
              <div className="text-[11px] text-foreground leading-snug">{unit.address}</div>
            </div>
          </div>
          {onViewDetails && (
            <button
              onClick={(e) => { e.stopPropagation(); onViewDetails(); }}
              className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-medium hover:bg-primary/90 transition-colors shrink-0"
            >
              Details
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default GensetListItem;
