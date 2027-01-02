'use client';

import React, { useState, useMemo, useTransition } from 'react';
import { useCron } from '@/hooks/useCron';
import { nextRuns } from '@/lib/cron/index';
import { Button } from './ui/button';
import { BenchLoader } from './bench-loader';
import { Activity } from 'lucide-react';

export function timelineX(
  run: Date,
  from: Date,
  days: number,
  width: number
): number {
  const durationMs = days * 24 * 60 * 60 * 1000;
  const elapsedMs = run.getTime() - from.getTime();
  if (durationMs <= 0) return 0;
  return (elapsedMs / durationMs) * width;
}

export function Timeline() {
  const { state, liveParse, pending } = useCron();
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(7);
  const [isTransitioning, startTransition] = useTransition();
  const isBusy = pending || isTransitioning;

  const handleRangeChange = (days: 7 | 14 | 30) => {
    startTransition(() => {
      setRangeDays(days);
    });
  };

  const fromDate = useMemo(() => {
    if (state.nowOverride) {
      const parsed = new Date(state.nowOverride);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  }, [state.nowOverride]);

  const untilDate = useMemo(() => {
    return new Date(fromDate.getTime() + rangeDays * 24 * 60 * 60 * 1000);
  }, [fromDate, rangeDays]);

  const { timelineRuns, isCapped } = useMemo(() => {
    if (!liveParse.ok || !('schedule' in liveParse)) {
      return { timelineRuns: [], isCapped: false };
    }
    const runs = nextRuns(liveParse.schedule, {
      tz: state.tz,
      from: fromDate,
      count: 2000,
      until: untilDate,
    });
    return {
      timelineRuns: runs,
      isCapped: runs.length >= 2000,
    };
  }, [liveParse, state.tz, fromDate, untilDate]);

  const visibleRuns = useMemo(() => timelineRuns.slice(0, 500), [timelineRuns]);

  const svgWidth = 800;
  const svgHeight = 120;
  const paddingX = 30;
  const trackWidth = svgWidth - 2 * paddingX;
  const axisY = 65;

  const dayTicks = useMemo(() => {
    const ticks: { label: string; x: number; date: Date }[] = [];
    for (let i = 0; i <= rangeDays; i++) {
      const d = new Date(fromDate.getTime() + i * 24 * 60 * 60 * 1000);
      const x = paddingX + (i / rangeDays) * trackWidth;
      const monthStr = d.toLocaleString('en-US', { month: 'short', timeZone: state.tz });
      const dayStr = d.toLocaleString('en-US', { day: 'numeric', timeZone: state.tz });
      ticks.push({ label: `${monthStr} ${dayStr}`, x, date: d });
    }
    return ticks;
  }, [fromDate, rangeDays, trackWidth, paddingX, state.tz]);

  return (
    <div className="flex flex-col border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-paper">
      {/* Header */}
      <div className="p-3 border-b-[1.5px] border-border/70 bg-paper flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-foreground" strokeWidth={1.75} />
          <h2 className="font-mono text-xs font-bold text-foreground">
            Execution timeline
          </h2>
          {isCapped && (
            <span
              data-testid="timeline-cap"
              className="font-mono text-[10px] font-semibold px-2 py-0.5 bg-secondary text-secondary-foreground border border-border tabular-nums"
            >
              Capped at 2,000 runs
            </span>
          )}
        </div>

        {/* Range selectors */}
        <div className="flex items-center gap-1">
          {([7, 14, 30] as const).map((days) => (
            <Button
              key={days}
              variant={rangeDays === days ? 'default' : 'outline'}
              size="sm"
              data-testid={`timeline-range-${days}`}
              onClick={() => handleRangeChange(days)}
              className="font-mono text-[11px] font-semibold h-7 px-2 tabular-nums"
            >
              {days}d
            </Button>
          ))}
        </div>
      </div>

      <div className="p-4 flex flex-col gap-3 font-mono">
        <div className="relative border-[1.5px] border-border rounded-[4px] ll-graph p-3 overflow-x-auto">
          {isBusy && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-paper/75">
              <BenchLoader label="Plotting timeline" compact />
            </div>
          )}
          <svg
            key={`${state.expr}-${rangeDays}-${state.tz}`}
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full min-w-[560px] h-32 select-none"
            aria-label="Execution timeline visualization"
          >
            {/* Base line */}
            <line
              x1={paddingX}
              y1={axisY}
              x2={svgWidth - paddingX}
              y2={axisY}
              stroke="currentColor"
              strokeWidth="2.5"
              className="text-foreground"
            />

            {/* Day tick lines and date labels */}
            {dayTicks.map((tick, idx) => (
              <g key={idx}>
                <line
                  x1={tick.x}
                  y1={axisY - 12}
                  x2={tick.x}
                  y2={axisY + 12}
                  stroke="currentColor"
                  strokeWidth="1"
                  className="text-border/40"
                />
                {(rangeDays === 7 || idx % (rangeDays === 14 ? 2 : 5) === 0 || idx === rangeDays) && (
                  <text
                    x={tick.x}
                    y={axisY + 28}
                    textAnchor="middle"
                    className="fill-muted-foreground text-[10px] font-medium"
                  >
                    {tick.label}
                  </text>
                )}
              </g>
            ))}

            {/* Run Execution Indicators */}
            {visibleRuns.map((run, idx) => {
              const x = paddingX + timelineX(run, fromDate, rangeDays, trackWidth);
              const clampedX = Math.max(paddingX, Math.min(svgWidth - paddingX, x));

              return (
                <g
                  key={idx}
                  className="bench-bar"
                  style={{ '--bar-i': idx } as React.CSSProperties}
                >
                  <line
                    x1={clampedX}
                    y1={axisY - 24}
                    x2={clampedX}
                    y2={axisY}
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-foreground"
                  />
                  <rect
                    data-testid="timeline-dot"
                    x={clampedX - 4}
                    y={axisY - 28}
                    width="8"
                    height="8"
                    className="fill-primary stroke-border"
                    strokeWidth="1.5"
                  />
                  <circle
                    data-testid="timeline-dot-target"
                    cx={clampedX}
                    cy={axisY - 24}
                    r="8"
                    className="opacity-0"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-medium text-foreground">
              <span className="w-3 h-3 bg-primary border border-border inline-block" />
              <span>Scheduled trigger</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-paper-dark border border-border/60 border-dashed inline-block" />
              <span>Idle window</span>
            </span>
          </div>
          <span className="font-semibold bg-paper border border-border px-2 py-0.5 text-foreground tabular-nums">
            {timelineRuns.length} runs / {rangeDays}d
          </span>
        </div>
      </div>
    </div>
  );
}
