'use client';

import React, { useTransition } from 'react';
import { useCron } from '@/hooks/useCron';
import { formatLocal, formatUtc } from '@/lib/timezone';
import { flagRun } from '@/lib/dst';
import { formatDistanceToNowStrict } from 'date-fns';
import { Button } from './ui/button';
import { BenchLoader, SkeletonBlock } from './bench-loader';
import { ReceiptText, CalendarDays } from 'lucide-react';

export function NextRunsTable() {
  const { state, dispatch, analysis, pending } = useCron();
  const [isTransitioning, startTransition] = useTransition();
  const { runs, transitions } = analysis;
  const isBusy = pending || isTransitioning;

  const handleCountChange = (n: 25 | 50 | 100) => {
    startTransition(() => {
      dispatch({ type: 'SET_RUN_COUNT', n });
    });
  };

  return (
    <div className="flex flex-col border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-paper">
      {/* Header */}
      <div className="p-3 border-b-[1.5px] border-border/70 bg-paper flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ReceiptText className="w-4 h-4 text-foreground" strokeWidth={1.75} />
          <h2 className="font-mono text-xs font-bold text-foreground tabular-nums">
            Upcoming runs ({runs.length})
          </h2>
        </div>

        {/* Count toggle buttons */}
        <div className="flex items-center gap-1 font-mono">
          {([25, 50, 100] as const).map((n) => (
            <Button
              key={n}
              variant={state.runCount === n ? 'default' : 'outline'}
              size="sm"
              data-testid={n === 25 ? undefined : `show-${n}`}
              onClick={() => handleCountChange(n)}
              className="text-[11px] font-semibold h-7 px-2.5 tabular-nums"
            >
              {n}
            </Button>
          ))}
        </div>
      </div>

      {isBusy ? (
        <div className="relative p-4 flex flex-col gap-2" data-testid="runs-skeleton">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <SkeletonBlock className="col-span-1 h-7" />
              <SkeletonBlock className="col-span-4 h-7" />
              <SkeletonBlock className="col-span-3 h-7" />
              <SkeletonBlock className="col-span-2 h-7" />
              <SkeletonBlock className="col-span-2 h-7" />
            </div>
          ))}
          <div className="absolute inset-0 flex items-center justify-center bg-background/55">
            <BenchLoader label="Calculating runs" compact />
          </div>
        </div>
      ) : runs.length === 0 ? (
        <div className="p-8 text-center text-xs text-muted-foreground flex flex-col items-center gap-2 font-mono">
          <CalendarDays className="w-7 h-7 text-muted-foreground/50" strokeWidth={1.5} />
          <span>No upcoming execution times found within the lookup horizon.</span>
        </div>
      ) : (
        <div className="max-h-[380px] overflow-y-auto overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-[11px]">
            <thead className="sticky top-0 bg-paper-dark text-foreground z-10 border-b-[1.5px] border-border/70">
              <tr>
                <th className="py-2.5 px-2.5 border-r border-border/40 w-10 text-center font-semibold">
                  #
                </th>
                <th className="py-2.5 px-3 border-r border-border/40 font-semibold">
                  Local ({state.tz})
                </th>
                <th className="py-2.5 px-3 border-r border-border/40 font-semibold">
                  UTC
                </th>
                <th className="py-2.5 px-3 border-r border-border/40 font-semibold">
                  Delta
                </th>
                <th className="py-2.5 px-2.5 text-center font-semibold">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/20">
              {runs.map((run, idx) => {
                const isAmbiguous = flagRun(run, transitions) === 'dst-overlap';
                let relative = '';
                try {
                  relative = formatDistanceToNowStrict(run, { addSuffix: true });
                } catch {
                  relative = 'upcoming';
                }

                return (
                  <tr
                    key={`${run.getTime()}-${idx}`}
                    data-testid="next-runs-row"
                    className={`bench-row hover:bg-primary/20 ${
                      idx === 0 ? 'bg-primary/10' : ''
                    }`}
                  >
                    <td className="py-2 px-2.5 border-r border-border/20 text-center font-semibold tabular-nums text-muted-foreground">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-2 px-3 border-r border-border/20 font-semibold text-foreground tabular-nums whitespace-nowrap">
                      {formatLocal(run, state.tz)}
                    </td>
                    <td className="py-2 px-3 border-r border-border/20 text-muted-foreground tabular-nums whitespace-nowrap">
                      {formatUtc(run)}
                    </td>
                    <td className="py-2 px-3 border-r border-border/20 font-medium text-foreground whitespace-nowrap">
                      {relative} {idx === 0 ? '(next)' : ''}
                    </td>
                    <td className="py-2 px-2.5 text-center whitespace-nowrap">
                      {isAmbiguous ? (
                        <span
                          data-testid="ambiguous-badge"
                          className="inline-block px-1.5 py-0.5 bg-secondary text-secondary-foreground font-bold border border-border text-[10px]"
                        >
                          DST ambiguous
                        </span>
                      ) : (
                        <span className="inline-block px-1.5 py-0.5 bg-primary text-primary-foreground font-bold border border-border text-[10px]">
                          Scheduled
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
