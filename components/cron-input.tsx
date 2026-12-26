'use client';

import React, { ChangeEvent, useRef } from 'react';
import { useCron } from '@/hooks/useCron';
import { DIALECTS } from '@/lib/cron/dialects';
import { PRESETS } from '@/lib/cron/builder';
import { Input } from './ui/input';
import { ExternalLink, AlertCircle, Loader2 } from 'lucide-react';

interface FieldConfig {
  id: 'second' | 'minute' | 'hour' | 'dom' | 'month' | 'dow' | 'year';
  label: string;
  placeholder: string;
  subLabel?: string;
}

const UNIX_FIELDS: FieldConfig[] = [
  { id: 'minute', label: 'MIN', placeholder: '0-59', subLabel: 'Minute' },
  { id: 'hour', label: 'HOUR', placeholder: '0-23', subLabel: 'Hour' },
  { id: 'dom', label: 'DOM', placeholder: '1-31', subLabel: 'Day (month)' },
  { id: 'month', label: 'MONTH', placeholder: '1-12', subLabel: 'Month' },
  { id: 'dow', label: 'DOW', placeholder: '0-6', subLabel: 'Day (week)' },
];

const QUARTZ_FIELDS: FieldConfig[] = [
  { id: 'second', label: 'SEC', placeholder: '0-59', subLabel: 'Second' },
  { id: 'minute', label: 'MIN', placeholder: '0-59', subLabel: 'Minute' },
  { id: 'hour', label: 'HOUR', placeholder: '0-23', subLabel: 'Hour' },
  { id: 'dom', label: 'DOM', placeholder: '1-31, ? L W', subLabel: 'Day (month)' },
  { id: 'month', label: 'MONTH', placeholder: '1-12', subLabel: 'Month' },
  { id: 'dow', label: 'DOW', placeholder: '1-7, ? L #', subLabel: 'Day (week)' },
  { id: 'year', label: 'YEAR', placeholder: '1970-2099', subLabel: 'Year' },
];

export function CronInput() {
  const { state, dispatch, liveParse, pending, nowIssue } = useCron();
  const rawInputRef = useRef<HTMLInputElement>(null);

  const meta = DIALECTS[state.dialect];
  const isQuartz = meta?.family === 'quartz';
  const isRate = state.expr.trim().startsWith('rate(');
  const safeDocUrl =
    meta?.docUrl && meta.docUrl.startsWith('https://') ? meta.docUrl : null;

  const fields = isQuartz ? QUARTZ_FIELDS : UNIX_FIELDS;
  const tokens = state.expr.trim().split(/\s+/);

  const handleRawChange = (e: ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: 'SET_EXPR', expr: e.target.value });
  };

  const handleFieldChange = (fieldIndex: number, val: string) => {
    const currentTokens = state.expr.trim().split(/\s+/);
    while (currentTokens.length < fields.length && !isQuartz) {
      currentTokens.push('*');
    }
    while (currentTokens.length < 6 && isQuartz) {
      currentTokens.push(fieldIndex === 3 ? '?' : fieldIndex === 5 ? '?' : '*');
    }

    currentTokens[fieldIndex] = val;
    const newExpr = currentTokens.filter(Boolean).join(' ');
    dispatch({ type: 'SET_EXPR', expr: newExpr });
  };

  const handlePresetClick = (presetExpr: string) => {
    dispatch({ type: 'SET_EXPR', expr: presetExpr });
  };

  const handleNowChange = (e: ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: 'SET_NOW', value: e.target.value || null });
  };

  const getFieldError = (fieldId: string) => {
    if (liveParse.ok) return null;
    const normField =
      fieldId === 'dom'
        ? 'dayOfMonth'
        : fieldId === 'dow'
        ? 'dayOfWeek'
        : fieldId;
    return liveParse.issues.find((i) => i.field === normField || i.field === fieldId);
  };

  return (
    <div className="flex flex-col gap-4 p-4 lg:p-5 border-2 border-border bg-card shadow-[4px_4px_0px_var(--border)]">
      {/* Raw Expression Input Bar */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b-2 border-border">
          <div className="flex items-center gap-2">
            <label
              htmlFor="cron-raw-input"
              className="font-mono text-xs font-semibold text-muted-foreground"
            >
              {meta?.label || 'Cron'} expression
            </label>
            {pending ? (
              <span
                data-testid="calculating"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-muted-foreground"
              >
                <Loader2 className="w-3 h-3 motion-safe:animate-spin" />
                Calculating
              </span>
            ) : liveParse.ok ? (
              <span className="font-mono text-[11px] font-semibold bg-primary text-primary-foreground border border-border px-1.5 py-0.5 tabular-nums">
                Valid ({tokens.length} tokens)
              </span>
            ) : (
              <span className="font-mono text-[11px] font-semibold bg-destructive text-destructive-foreground border border-destructive px-1.5 py-0.5">
                Syntax error
              </span>
            )}
          </div>
          {safeDocUrl && (
            <a
              href={safeDocUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-foreground hover:bg-primary hover:text-primary-foreground px-2 py-0.5 border border-border bg-card bench-btn"
            >
              <span>{meta.label} docs</span>
              <ExternalLink className="w-3 h-3" strokeWidth={1.75} />
            </a>
          )}
        </div>

        <div className="relative">
          <input
            id="cron-raw-input"
            ref={rawInputRef}
            data-testid="cron-input"
            value={state.expr}
            onChange={handleRawChange}
            placeholder="0 9 * * 1-5"
            spellCheck="false"
            autoComplete="off"
            className="w-full bg-paper p-3 border-2 border-border font-mono font-bold text-xl lg:text-2xl text-foreground tracking-wider tabular-nums focus:outline-none focus:border-primary shadow-[inset_2px_2px_0px_rgba(0,0,0,0.08)] dark:shadow-[inset_2px_2px_0px_rgba(0,0,0,0.5)] select-all transition-colors"
          />
        </div>

        {!liveParse.ok && liveParse.issues.length > 0 && (
          <div className="bench-panel-enter flex flex-col gap-1.5 p-3 bg-destructive/10 border-2 border-destructive text-destructive font-mono text-xs">
            {liveParse.issues.map((issue, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={2} />
                <span className="font-medium">{issue.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Per-field Token Breakdown */}
      {!isRate && (
        <div className="flex flex-col gap-2 pt-3 border-t-2 border-border">
          <span className="font-mono text-[11px] font-semibold text-muted-foreground">
            Field segments
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-2">
            {fields.map((f, i) => {
              const val = tokens[i] || '';
              const err = getFieldError(f.id);
              const hasVal = Boolean(val && val !== '*');

              return (
                <div
                  key={f.id}
                  className={`border-2 p-2 flex flex-col justify-between gap-1.5 text-center shadow-[2px_2px_0px_var(--border)] transition-colors ${
                    err
                      ? 'border-destructive bg-destructive/10'
                      : hasVal
                      ? 'border-border bg-primary/20'
                      : 'border-border bg-paper'
                  }`}
                >
                  <span className="font-mono text-[10px] font-bold tracking-wider border-b border-border/30 pb-1 text-muted-foreground">
                    {f.label}
                  </span>
                  <input
                    data-testid={`field-${f.id}`}
                    value={val}
                    onChange={(e) => handleFieldChange(i, e.target.value)}
                    placeholder={f.placeholder}
                    autoComplete="off"
                    aria-label={f.subLabel || f.label}
                    className="w-full text-center bg-card border-2 border-border font-mono font-bold text-base text-foreground tabular-nums focus:outline-none focus:border-primary px-1 py-1 transition-colors"
                  />
                  <span className="font-mono text-[10px] text-muted-foreground truncate">
                    {f.subLabel || f.placeholder}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Presets Quick-Seed Chips */}
      <div className="flex flex-col gap-2 pt-3 border-t-2 border-border">
        <span className="font-mono text-[11px] font-semibold text-muted-foreground">
          Quick presets
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.filter((p) => p.id !== 'custom').map((p) => {
            const isActive = state.expr.trim() === p.expr.trim();
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePresetClick(p.expr)}
                className={`px-2.5 py-1 font-mono text-[11px] font-semibold border-2 border-border shadow-[2px_2px_0px_var(--border)] bench-btn tabular-nums ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card text-foreground hover:bg-muted'
                }`}
              >
                {p.expr}
              </button>
            );
          })}
        </div>
      </div>

      {/* Simulated "Now" Time Override */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-paper p-3 border-2 border-border">
        <label
          htmlFor="now-input-id"
          className="font-mono text-xs font-semibold text-foreground shrink-0"
        >
          Simulate reference time (ISO 8601)
        </label>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Input
            id="now-input-id"
            data-testid="now-input"
            value={state.nowOverride || ''}
            onChange={handleNowChange}
            placeholder="2026-10-16T00:00:00Z"
            className="text-xs font-mono max-w-sm h-8 bg-card border-2 border-border tabular-nums"
          />
          {state.nowOverride && (
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_NOW', value: null })}
              className="px-2.5 h-8 font-mono text-xs font-semibold bg-card border-2 border-border hover:bg-primary hover:text-primary-foreground shadow-[2px_2px_0px_var(--border)] bench-btn shrink-0"
            >
              Reset
            </button>
          )}
        </div>
      </div>
      {nowIssue && (
        <span className="font-mono text-xs text-secondary-ink font-medium flex items-center gap-1.5 p-2.5 bg-secondary/15 border-2 border-secondary">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          {nowIssue}
        </span>
      )}
    </div>
  );
}
