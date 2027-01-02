'use client';

import React, { useMemo } from 'react';
import { useCron } from '@/hooks/useCron';
import { explain } from '@/lib/cron/formatter';
import { Info } from 'lucide-react';

export function ExplanationPanel() {
  const { state, liveParse } = useCron();

  const explanation = useMemo(() => {
    if (!liveParse.ok || !('schedule' in liveParse)) return null;
    return explain(liveParse.schedule, state.dialect, state.tz);
  }, [liveParse, state.dialect, state.tz]);

  if (!state.expr.trim()) {
    return (
      <div className="border-[1.5px] border-border rounded-[4px] bg-card p-5 shadow-ll-paper font-mono">
        <span className="text-xs font-semibold text-muted-foreground block mb-1">
          Schedule explanation
        </span>
        <p className="text-sm text-muted-foreground">
          Empty expression. Enter a cron expression below to inspect its meaning.
        </p>
      </div>
    );
  }

  if (!liveParse.ok || !explanation) {
    return (
      <div className="bench-panel-enter border-2 border-destructive bg-destructive/10 p-5 shadow-ll-paper font-mono">
        <span className="text-xs font-semibold text-destructive block mb-1">
          Schedule explanation
        </span>
        <p className="text-sm font-semibold text-destructive">
          Invalid cron expression syntax. Fix the highlighted field below.
        </p>
      </div>
    );
  }

  const { summary, fields, notes } = explanation;

  return (
    <div className="ll-tape-strip flex flex-col rounded-[4px] border-[1.5px] border-border shadow-ll-paper overflow-hidden">
      {/* Ruled Paper Summary Banner */}
      <div className="p-4 pl-10 lg:p-6 lg:pl-12 ll-ruled border-b-[1.5px] border-border">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-bold text-muted-foreground">
              Plain-English summary
            </span>
            <h1
              key={summary}
              data-testid="explanation-summary"
              className="bench-panel-enter text-xl sm:text-2xl lg:text-3xl font-bold tracking-[-0.02em] text-foreground leading-snug"
            >
              <span className="ll-highlight">{summary}</span>
            </h1>
          </div>
          <div className="font-mono text-xs font-bold bg-slip text-ink-you border-[1.5px] border-border rounded-[3px] px-3 py-1.5 shadow-ll-slip shrink-0 self-start md:self-auto">
            {state.tz} &middot; {state.dialect}
          </div>
        </div>
      </div>

      {/* Field Breakdown */}
      {fields.length > 0 && (
        <div className="p-4 bg-card flex flex-col gap-2.5">
          <span className="text-[11px] font-bold text-muted-foreground">
            Field breakdown
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {fields.map((f) => {
              const fieldKey = f.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
              return (
                <div
                  key={f.name}
                  data-testid={`explanation-field-${fieldKey}`}
                  className="flex flex-col p-3 rounded-[4px] bg-slip border border-border/80 shadow-ll-slip font-mono text-xs"
                >
                  <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-rule-blue/40">
                    <span className="font-sans font-bold text-[11px] text-muted-foreground">
                      {f.name}
                    </span>
                    <span className="font-bold bg-sticky-blue/60 border border-border/70 rounded-[3px] px-1.5 py-0.5 text-ink-you tabular-nums">
                      {f.raw}
                    </span>
                  </div>
                  <div className="font-sans font-medium text-foreground text-xs">{f.text}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dialect Notes */}
      {notes.length > 0 && (
        <div className="p-3.5 bg-paper border-t border-rule-blue/45 text-xs flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 font-bold text-muted-foreground">
            <Info className="w-3.5 h-3.5 text-ink-you" strokeWidth={1.75} />
            <span>Dialect notes</span>
          </div>
          <div className="flex flex-col gap-1 text-muted-foreground">
            {notes.map((note, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-primary-ink font-bold">&bull;</span>
                <span>{note}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
