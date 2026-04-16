import { useRef } from 'react';

interface Column {
  key: string;
  label: string;
  width?: number;
  align?: 'left' | 'right' | 'center';
  render?: (value: any, row: any) => React.ReactNode;
}

interface Props {
  columns: Column[];
  data: any[];
  rowHeight?: number;
  height?: number;
}

export default function VirtualTable({ columns, data, rowHeight = 40, height = 400 }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const visibleCount = Math.ceil(height / rowHeight) + 2;

  const totalWidth = columns.reduce((s, c) => s + (c.width || 150), 0);

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="flex items-center border-b border-border bg-secondary/20" style={{ minWidth: totalWidth }}>
        {columns.map(col => (
          <div key={col.key} style={{ width: col.width || 150 }}
            className={`px-3 py-2.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wider ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}>
            {col.label}
          </div>
        ))}
      </div>
      <div ref={containerRef} className="overflow-y-auto overflow-x-auto" style={{ maxHeight: height }}>
        <div style={{ minWidth: totalWidth }}>
          {data.map((row, index) => (
            <div key={index} className={`flex items-center border-b border-border/30 ${index % 2 === 0 ? '' : 'bg-secondary/10'} hover:bg-secondary/20 transition-colors`}
              style={{ height: rowHeight }}>
              {columns.map(col => (
                <div key={col.key} style={{ width: col.width || 150 }}
                  className={`px-3 py-1 text-[11px] truncate ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'} text-foreground`}>
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
