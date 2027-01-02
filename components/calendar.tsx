'use client';

import React, { useState, useEffect, useMemo, useTransition } from 'react';
import { useCron } from '@/hooks/useCron';
import { dayMatches } from '@/lib/cron/index';
import { BenchLoader } from './bench-loader';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

export function weekStartDefault(locale: string): 1 | 7 {
  try {
    if (!locale) return 7;
    const loc = new Intl.Locale(locale);
    const weekInfo = (loc as unknown as { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } });
    const firstDay = weekInfo.getWeekInfo?.()?.firstDay ?? weekInfo.weekInfo?.firstDay;
    if (firstDay !== undefined) {
      return firstDay === 1 ? 1 : 7;
    }
    const region = loc.region || (locale.includes('-') ? locale.split('-')[1].toUpperCase() : '');
    if (['US', 'CA', 'MX', 'BR', 'JP', 'IL', 'SA'].includes(region)) {
      return 7;
    }
    return 1;
  } catch {
    return 7;
  }
}

export function monthGrid(
  year: number,
  month: number,
  weekStart: 1 | 7
): { date: Date | null }[][] {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const firstDayJsDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();

  const startOffset = weekStart === 7 ? firstDayJsDow : (firstDayJsDow + 6) % 7;

  const rows: { date: Date | null }[][] = [];
  let currentRow: { date: Date | null }[] = [];

  for (let i = 0; i < startOffset; i++) {
    currentRow.push({ date: null });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    currentRow.push({ date: new Date(Date.UTC(year, month - 1, d)) });
    if (currentRow.length === 7) {
      rows.push(currentRow);
      currentRow = [];
    }
  }

  if (currentRow.length > 0) {
    while (currentRow.length < 7) {
      currentRow.push({ date: null });
    }
    rows.push(currentRow);
  }

  return rows;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function Calendar() {
  const { state, liveParse, pending } = useCron();
  const [isTransitioning, startTransition] = useTransition();
  const isBusy = pending || isTransitioning;

  const referenceDate = useMemo(() => {
    if (state.nowOverride) {
      const parsed = new Date(state.nowOverride);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  }, [state.nowOverride]);

  const [currentYear, setCurrentYear] = useState<number>(referenceDate.getUTCFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(referenceDate.getUTCMonth() + 1);
  const [weekStart, setWeekStart] = useState<1 | 7>(7);

  useEffect(() => {
    setCurrentYear(referenceDate.getUTCFullYear());
    setCurrentMonth(referenceDate.getUTCMonth() + 1);
  }, [referenceDate]);

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      const locale = navigator.language || 'en-US';
      setWeekStart(weekStartDefault(locale));
    }
  }, []);

  const grid = useMemo(() => {
    return monthGrid(currentYear, currentMonth, weekStart);
  }, [currentYear, currentMonth, weekStart]);

  const prevMonth = () => {
    startTransition(() => {
      if (currentMonth === 1) {
        setCurrentMonth(12);
        setCurrentYear((y) => y - 1);
      } else {
        setCurrentMonth((m) => m - 1);
      }
    });
  };

  const nextMonth = () => {
    startTransition(() => {
      if (currentMonth === 12) {
        setCurrentMonth(1);
        setCurrentYear((y) => y + 1);
      } else {
        setCurrentMonth((m) => m + 1);
      }
    });
  };

  const schedule = liveParse.ok && 'schedule' in liveParse ? liveParse.schedule : null;

  const activeDaysCount = useMemo(() => {
    if (!schedule) return 0;
    const daysInMonth = new Date(Date.UTC(currentYear, currentMonth, 0)).getUTCDate();
    let count = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      if (dayMatches(schedule, currentYear, currentMonth, d)) {
        count++;
      }
    }
    return count;
  }, [schedule, currentYear, currentMonth]);

  const weekdayHeaders =
    weekStart === 7
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  let activeIdx = 0;

  return (
    <div className="flex flex-col border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-paper">
      {/* Header */}
      <div className="p-3 border-b-[1.5px] border-border/70 bg-paper flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-foreground" strokeWidth={1.75} />
          <h2 className="font-mono text-xs font-bold text-foreground">
            {MONTH_NAMES[currentMonth - 1]} {currentYear}
          </h2>
        </div>

        <div className="flex items-center gap-2 font-mono">
          <span className="text-[11px] font-semibold bg-primary text-primary-foreground px-2 py-0.5 border border-border tabular-nums">
            {activeDaysCount} active {activeDaysCount === 1 ? 'day' : 'days'}
          </span>

          <div className="flex items-center border-[1.5px] border-border rounded-[4px] bg-card">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="p-1.5 hover:bg-muted border-r-2 border-border bench-btn"
            >
              <ChevronLeft className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="p-1.5 hover:bg-muted bench-btn"
            >
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>

      <div className="relative p-4 font-mono">
        {isBusy && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-card/70">
            <BenchLoader label="Updating matrix" compact />
          </div>
        )}
        <div
          key={`${currentYear}-${currentMonth}-${state.expr}`}
          className="grid grid-cols-7 border-t-2 border-l-2 border-border bg-paper-dark"
        >
          {weekdayHeaders.map((day, idx) => (
            <div
              key={idx}
              className={`p-1.5 text-center text-[11px] font-semibold bg-card border-r-2 border-b-[1.5px] border-border/70 ${
                day === 'Sun' || day === 'Sat' ? 'text-muted-foreground' : 'text-foreground'
              }`}
            >
              {day}
            </div>
          ))}

          {grid.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              if (!cell.date) {
                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    className="p-1.5 min-h-[48px] bg-paper-dark border-r-2 border-b-[1.5px] border-border/70 opacity-40"
                  />
                );
              }

              const dayNum = cell.date.getUTCDate();
              const cellMonth = cell.date.getUTCMonth() + 1;
              const cellYear = cell.date.getUTCFullYear();
              const isMatch = schedule ? dayMatches(schedule, cellYear, cellMonth, dayNum) : false;
              const idxForStagger = isMatch ? activeIdx++ : 0;

              return (
                <div
                  key={`${rIdx}-${cIdx}`}
                  data-testid={isMatch ? 'calendar-active-day' : undefined}
                  style={
                    isMatch
                      ? ({ '--cell-i': idxForStagger } as React.CSSProperties)
                      : undefined
                  }
                  className={`bench-cell p-1.5 min-h-[48px] border-r-2 border-b-[1.5px] border-border/70 flex flex-col justify-between ${
                    isMatch
                      ? 'bench-cell-active bg-primary text-primary-foreground font-bold'
                      : 'bg-card text-muted-foreground hover:bg-paper'
                  }`}
                >
                  <span className="text-xs font-bold leading-none tabular-nums">
                    {dayNum}
                  </span>
                  {isMatch && (
                    <span className="text-[9px] font-bold bg-foreground text-background px-1 self-start">
                      On
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
