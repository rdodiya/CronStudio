'use client';

import React from 'react';
import { useCron } from '@/hooks/useCron';
import { Gauge } from 'lucide-react';

export function FrequencySummary() {
  const { analysis, state } = useCron();
  const freq = analysis.frequency;

  if (!state.expr.trim() || !freq) {
    return null;
  }

  const fmt = (n: number, decimals = 1) => {
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: n % 1 === 0 ? 0 : decimals,
    }).format(n);
  };

  const densityPercent = Math.min(100, Math.round((freq.matchingDays / 365) * 100));

  return (
    <div className="flex flex-col md:flex-row items-stretch justify-between gap-3 p-4 bg-paper border-2 border-border shadow-[4px_4px_0px_var(--border)]">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 flex-1">
        <div className="bg-card border-2 border-border p-3 shadow-[2px_2px_0px_var(--border)]">
          <span className="font-mono text-[11px] font-medium text-muted-foreground block">
            Per day
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="font-mono text-2xl font-bold text-foreground tabular-nums">
              {fmt(freq.perDay)}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">avg</span>
          </div>
        </div>

        <div className="bg-card border-2 border-border p-3 shadow-[2px_2px_0px_var(--border)]">
          <span className="font-mono text-[11px] font-medium text-muted-foreground block">
            Per week
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="font-mono text-2xl font-bold text-foreground tabular-nums">
              {fmt(freq.perWeek)}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">runs</span>
          </div>
        </div>

        <div className="bg-card border-2 border-border p-3 shadow-[2px_2px_0px_var(--border)]">
          <span className="font-mono text-[11px] font-medium text-muted-foreground block">
            Per month
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="font-mono text-2xl font-bold text-foreground tabular-nums">
              {fmt(freq.perMonth)}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">avg</span>
          </div>
        </div>

        <div className="bg-card border-2 border-border p-3 shadow-[2px_2px_0px_var(--border)]">
          <span className="font-mono text-[11px] font-medium text-muted-foreground block">
            Per year
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="font-mono text-2xl font-bold text-primary-ink tabular-nums">
              {fmt(freq.perYear, 0)}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">total</span>
          </div>
        </div>
      </div>

      {/* Density Gauge Badge */}
      <div className="bg-card border-2 border-border p-3 shadow-[2px_2px_0px_var(--border)] flex items-center gap-3 shrink-0">
        <div className="w-12 h-12 bg-primary text-primary-foreground border-2 border-border flex items-center justify-center font-mono font-bold text-base shadow-[2px_2px_0px_var(--border)] tabular-nums">
          {densityPercent}%
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-foreground">
            <Gauge className="w-3.5 h-3.5 text-primary-ink" strokeWidth={1.75} />
            <span>Year coverage</span>
          </div>
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {freq.matchingDays} active days in next 365d
          </span>
        </div>
      </div>
    </div>
  );
}
