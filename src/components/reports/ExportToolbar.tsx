import { FileText, FileSpreadsheet, CalendarClock, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  reportName?: string;
}

export default function ExportToolbar({ reportName = 'Report' }: Props) {
  return (
    <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-card/95 backdrop-blur-sm border border-border rounded-xl p-2 shadow-xl">
      <button onClick={() => toast.info('PDF export — server-side rendering required')}
        className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-[12px] font-medium hover:bg-primary/90 transition-colors">
        <FileText size={14} /> PDF
      </button>
      <button onClick={() => toast.info('Excel export queued')}
        className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary text-foreground text-[12px] font-medium hover:bg-secondary/80 transition-colors border border-border">
        <FileSpreadsheet size={14} /> Excel
      </button>
      <button onClick={() => toast.info('Schedule this report from Admin → Scheduled Reports')}
        className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary text-foreground text-[12px] font-medium hover:bg-secondary/80 transition-colors border border-border">
        <CalendarClock size={14} /> Schedule
      </button>
      <button onClick={() => toast.info('WhatsApp sharing requires API integration')}
        className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-secondary text-foreground text-[12px] font-medium hover:bg-secondary/80 transition-colors border border-border">
        <MessageCircle size={14} /> WhatsApp
      </button>
    </div>
  );
}
