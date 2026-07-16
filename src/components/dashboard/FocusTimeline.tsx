import { format, parseISO } from 'date-fns';
import { Zap } from 'lucide-react';
import { FocusSession } from '@/lib/dashboard/types';

interface FocusTimelineProps {
  sessions: FocusSession[];
  totalMinutes: number;
  goalMinutes: number;
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function FocusTimeline({ sessions, totalMinutes, goalMinutes }: FocusTimelineProps) {
  const percent = Math.min(100, (totalMinutes / goalMinutes) * 100);

  return (
    <div className="rounded-2xl border border-white/8 bg-white/5 p-4 h-72 flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-white/60">Focus timeline</h3>
        <span className="text-xs font-semibold text-amber-400">{formatDuration(totalMinutes)}</span>
      </div>

      <div className="w-full h-1.5 rounded-full bg-white/8 overflow-hidden mb-3">
        <div
          className="h-full rounded-full bg-amber-400 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 -mr-1 pr-1">
        {sessions.length === 0 ? (
          <p className="text-xs text-white/25 text-center py-8">No sessions yet today</p>
        ) : (
          sessions
            .slice()
            .reverse()
            .map((session) => {
              const isRunning = session.endedAt === null;
              return (
                <div
                  key={session.id}
                  className="flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2"
                >
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: session.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-white truncate">{session.project}</p>
                    <p className="text-[10px] text-white/35">
                      {format(parseISO(session.startedAt), 'HH:mm')}
                      {session.endedAt ? ` – ${format(parseISO(session.endedAt), 'HH:mm')}` : ' – now'}
                    </p>
                  </div>
                  {isRunning && <Zap className="w-3.5 h-3.5 text-amber-400 animate-pulse flex-shrink-0" />}
                  <span className="text-[11px] font-semibold text-white/50 flex-shrink-0">
                    {formatDuration(session.durationMinutes)}
                  </span>
                </div>
              );
            })
        )}
      </div>
    </div>
  );
}
