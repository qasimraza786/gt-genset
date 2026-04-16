import { useRef } from 'react';
// @ts-ignore
import { FixedSizeList as List } from 'react-window';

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
  const listRef = useRef<List>(null);

  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const row = data[index];
    return (
      <div style={style} className={`flex items-center border-b border-border/30 ${index % 2 === 0 ? '' : 'bg-secondary/10'} hover:bg-secondary/20 transition-colors`}>
        {columns.map(col => (
          <div key={col.key} style={{ width: col.width || 150 }}
            className={`px-3 py-1 text-[11px] truncate ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'} text-foreground`}>
            {col.render ? col.render(row[col.key], row) : row[col.key]}
          </div>
        ))}
      </div>
    );
  };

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
      <div className="overflow-x-auto">
        <div style={{ minWidth: totalWidth }}>
          <List ref={listRef} height={Math.min(height, data.length * rowHeight)} itemCount={data.length} itemSize={rowHeight} width="100%">
            {Row}
          </List>
        </div>
      </div>
    </div>
  );
}
