'use client';

import React, { useMemo } from 'react';
import { useCron } from '@/hooks/useCron';
import {
  builderToExpr,
  exprToBuilder,
  PRESETS,
  BuilderState,
} from '@/lib/cron/builder';
import { convertUnixToQuartz } from '@/lib/cron/compatibility';
import { DIALECTS } from '@/lib/cron/dialects';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { SlidersHorizontal } from 'lucide-react';

const WEEKDAYS = [
  { val: 1, label: 'Mon', qtz: 2 },
  { val: 2, label: 'Tue', qtz: 3 },
  { val: 3, label: 'Wed', qtz: 4 },
  { val: 4, label: 'Thu', qtz: 5 },
  { val: 5, label: 'Fri', qtz: 6 },
  { val: 6, label: 'Sat', qtz: 7 },
  { val: 0, label: 'Sun', qtz: 1 },
];

function getPresetTestId(preset: { id: string; label: string }): string {
  if (preset.id === 'weekdays-9am' || preset.label.toLowerCase().includes('weekdays')) {
    return 'preset-weekdays-at-9-00-am';
  }
  const slug = preset.label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `preset-${slug}`;
}

export function VisualBuilder() {
  const { state, dispatch } = useCron();
  const isQuartz = DIALECTS[state.dialect]?.family === 'quartz';

  const builderState: BuilderState = useMemo(() => {
    const parsed = exprToBuilder(state.expr);
    if (parsed) {
      return parsed;
    }
    return {
      frequency: 'custom',
      everyN: 1,
      minute: 0,
      hour: 9,
      weekdays: [1, 2, 3, 4, 5],
      dayOfMonth: 1,
    };
  }, [state.expr]);

  const handleFrequencyChange = (freq: BuilderState['frequency']) => {
    if (freq === 'custom') return;
    const nextState: BuilderState = { ...builderState, frequency: freq };
    let newExpr = builderToExpr(nextState);
    if (isQuartz) newExpr = convertUnixToQuartz(newExpr);
    dispatch({ type: 'SET_EXPR', expr: newExpr });
  };

  const updateBuilder = (patch: Partial<BuilderState>) => {
    const nextState: BuilderState = { ...builderState, ...patch };
    let newExpr = builderToExpr(nextState);
    if (isQuartz) newExpr = convertUnixToQuartz(newExpr);
    dispatch({ type: 'SET_EXPR', expr: newExpr });
  };

  const handlePresetClick = (presetExpr: string) => {
    let expr = presetExpr;
    if (isQuartz) expr = convertUnixToQuartz(presetExpr);
    dispatch({ type: 'SET_EXPR', expr });
  };

  const toggleWeekday = (day: number) => {
    const current = builderState.weekdays;
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day].sort((a, b) => a - b);
    updateBuilder({ weekdays: next });
  };

  const cadenceTabs: { id: BuilderState['frequency']; label: string }[] = [
    { id: 'minutes', label: 'Minutes' },
    { id: 'hourly', label: 'Hourly' },
    { id: 'daily', label: 'Daily' },
    { id: 'weekly', label: 'Weekly' },
    { id: 'monthly', label: 'Monthly' },
    { id: 'custom', label: 'Custom' },
  ];

  return (
    <div className="flex flex-col border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-paper">
      {/* Header */}
      <div className="p-3 border-b-[1.5px] border-border/70 bg-paper flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-foreground" strokeWidth={1.75} />
          <h2 className="font-mono text-xs font-bold text-foreground">
            Visual builder
          </h2>
        </div>
        <span className="font-mono text-[10px] font-semibold bg-card text-muted-foreground border border-border px-1.5 py-0.5">
          Two-way sync
        </span>
      </div>

      <div className="p-4 flex flex-col gap-4">
        {/* Preset Buttons */}
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[11px] font-semibold text-muted-foreground block">
            Presets
          </span>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.filter((p) => p.id !== 'custom').map((p) => {
              const isActive = state.expr.trim() === p.expr.trim();
              return (
                <Button
                  key={p.id}
                  variant={isActive ? 'default' : 'outline'}
                  size="sm"
                  data-testid={getPresetTestId(p)}
                  onClick={() => handlePresetClick(p.expr)}
                  className="font-mono text-[11px] font-semibold"
                >
                  {p.label}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Cadence Selection Tabs */}
        <div className="flex flex-col gap-2 pt-3 border-t-[1.5px] border-border/70">
          <span className="font-mono text-[11px] font-semibold text-muted-foreground block">
            Cadence
          </span>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {cadenceTabs.map((tab) => {
              const isSelected = builderState.frequency === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleFrequencyChange(tab.id)}
                  className={`py-1.5 px-2 font-mono text-[11px] font-semibold border-[1.5px] border-border rounded-[4px] shadow-ll-slip bench-btn ${
                    isSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card text-foreground hover:bg-muted'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <select
            id="frequency-select"
            data-testid="frequency-select"
            value={builderState.frequency}
            onChange={(e) =>
              handleFrequencyChange(e.target.value as BuilderState['frequency'])
            }
            className="sr-only"
            aria-label="Cadence frequency select"
          >
            <option value="minutes">Every N minutes</option>
            <option value="hourly">Hourly</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="custom">Custom</option>
          </select>
        </div>

        {builderState.frequency === 'minutes' && (
          <div className="bench-panel-enter p-3 bg-paper border-[1.5px] border-border rounded-[4px] flex items-center gap-2 font-mono text-xs">
            <span className="font-semibold">Every</span>
            <Input
              type="number"
              min={1}
              max={59}
              value={builderState.everyN}
              onChange={(e) => updateBuilder({ everyN: Number(e.target.value) || 1 })}
              className="w-16 h-8 text-center font-bold tabular-nums"
            />
            <span className="font-semibold">minutes</span>
          </div>
        )}

        {builderState.frequency === 'hourly' && (
          <div className="bench-panel-enter p-3 bg-paper border-[1.5px] border-border rounded-[4px] flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="font-semibold">At minute</span>
            <Input
              type="number"
              min={0}
              max={59}
              value={builderState.minute}
              onChange={(e) => updateBuilder({ minute: Number(e.target.value) || 0 })}
              className="w-16 h-8 text-center font-bold tabular-nums"
            />
            <span className="font-semibold">every</span>
            <Input
              type="number"
              min={1}
              max={23}
              value={builderState.everyN}
              onChange={(e) => updateBuilder({ everyN: Number(e.target.value) || 1 })}
              className="w-16 h-8 text-center font-bold tabular-nums"
            />
            <span className="font-semibold">hour(s)</span>
          </div>
        )}

        {builderState.frequency === 'daily' && (
          <div className="bench-panel-enter p-3 bg-paper border-[1.5px] border-border rounded-[4px] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="font-mono text-xs font-semibold text-foreground block">
                Execution time
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                24-hour clock ({state.tz})
              </span>
            </div>
            <div className="flex items-center gap-1 font-mono text-lg font-bold bg-card border-[1.5px] border-border rounded-[4px] p-1 shadow-ll-slip">
              <Input
                type="number"
                min={0}
                max={23}
                aria-label="Hour"
                value={builderState.hour}
                onChange={(e) => updateBuilder({ hour: Number(e.target.value) || 0 })}
                className="w-12 h-7 text-center font-bold border-none shadow-none text-base p-0 tabular-nums"
              />
              <span>:</span>
              <Input
                type="number"
                min={0}
                max={59}
                aria-label="Minute"
                value={builderState.minute}
                onChange={(e) => updateBuilder({ minute: Number(e.target.value) || 0 })}
                className="w-12 h-7 text-center font-bold border-none shadow-none text-base p-0 tabular-nums"
              />
            </div>
          </div>
        )}

        {builderState.frequency === 'monthly' && (
          <div className="bench-panel-enter p-3 bg-paper border-[1.5px] border-border rounded-[4px] flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="font-semibold">On day</span>
            <Input
              type="number"
              min={1}
              max={31}
              value={builderState.dayOfMonth}
              onChange={(e) => updateBuilder({ dayOfMonth: Number(e.target.value) || 1 })}
              className="w-16 h-8 text-center font-bold tabular-nums"
            />
            <span className="font-semibold">at</span>
            <Input
              type="number"
              min={0}
              max={23}
              aria-label="Hour"
              value={builderState.hour}
              onChange={(e) => updateBuilder({ hour: Number(e.target.value) || 0 })}
              className="w-14 h-8 text-center font-bold tabular-nums"
            />
            <span className="font-bold">:</span>
            <Input
              type="number"
              min={0}
              max={59}
              aria-label="Minute"
              value={builderState.minute}
              onChange={(e) => updateBuilder({ minute: Number(e.target.value) || 0 })}
              className="w-14 h-8 text-center font-bold tabular-nums"
            />
          </div>
        )}

        {builderState.frequency === 'weekly' && (
          <div
            data-testid="weekday-checkboxes"
            className="bench-panel-enter flex flex-col gap-3 pt-3 border-t-[1.5px] border-border/70"
          >
            <div className="p-3 bg-paper border-[1.5px] border-border rounded-[4px] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold text-foreground block">
                  Execution time
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  Selected days ({state.tz})
                </span>
              </div>
              <div className="flex items-center gap-1 font-mono text-lg font-bold bg-card border-[1.5px] border-border rounded-[4px] p-1 shadow-ll-slip">
                <Input
                  type="number"
                  min={0}
                  max={23}
                  aria-label="Hour"
                  value={builderState.hour}
                  onChange={(e) => updateBuilder({ hour: Number(e.target.value) || 0 })}
                  className="w-12 h-7 text-center font-bold border-none shadow-none text-base p-0 tabular-nums"
                />
                <span>:</span>
                <Input
                  type="number"
                  min={0}
                  max={59}
                  aria-label="Minute"
                  value={builderState.minute}
                  onChange={(e) => updateBuilder({ minute: Number(e.target.value) || 0 })}
                  className="w-12 h-7 text-center font-bold border-none shadow-none text-base p-0 tabular-nums"
                />
              </div>
            </div>

            <div className="p-3 bg-paper border-[1.5px] border-border rounded-[4px] flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold text-foreground">
                  Weekdays ({isQuartz ? 'Quartz 1=Sun..7=Sat' : 'Unix 0=Sun..6=Sat'})
                </span>
                <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {builderState.weekdays.length} active
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {WEEKDAYS.map((day) => {
                  const isChecked = builderState.weekdays.includes(day.val);
                  return (
                    <button
                      key={day.val}
                      type="button"
                      data-testid={`weekday-checkbox-${day.val}`}
                      aria-pressed={isChecked}
                      onClick={() => toggleWeekday(day.val)}
                      className={`p-2 border-[1.5px] border-border rounded-[4px] flex flex-col items-center shadow-ll-slip bench-btn ${
                        isChecked
                          ? 'bg-primary text-primary-foreground font-bold'
                          : 'bg-card text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <span className="font-mono text-[9px] opacity-75 tabular-nums">
                        {isQuartz ? day.qtz : day.val}
                      </span>
                      <span className="font-mono text-xs font-bold">{day.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
