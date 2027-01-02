'use client';

import React from 'react';
import { useCron } from '@/hooks/useCron';
import {
  AlertCircle,
  AlertTriangle,
  Info,
  CheckCircle2,
  Scale,
} from 'lucide-react';

export function SafetyChecks() {
  const { analysis, state } = useCron();

  if (!state.expr.trim()) {
    return (
      <div className="border-[1.5px] border-border rounded-[4px] bg-card p-4 shadow-ll-paper font-mono">
        <div className="flex items-center gap-2 mb-2 pb-2 border-b-[1.5px] border-border/70">
          <Scale className="w-4 h-4 text-foreground" strokeWidth={1.75} />
          <h2 className="text-xs font-bold text-foreground">
            Safety diagnostics
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Empty expression. Enter a cron expression above to run diagnostics.
        </p>
      </div>
    );
  }

  const { safety, badges } = analysis;
  const criticalCount = safety.filter((s) => s.severity === 'error').length;

  return (
    <div className="flex flex-col border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-paper">
      {/* Header Bar */}
      <div className="p-3 border-b-[1.5px] border-border/70 bg-paper flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-foreground" strokeWidth={1.75} />
          <h2 className="font-mono text-xs font-bold text-foreground">
            Safety diagnostics
          </h2>
        </div>
        <span
          className={`font-mono text-[11px] font-semibold border border-border px-2 py-0.5 tabular-nums ${
            criticalCount > 0
              ? 'bg-destructive text-destructive-foreground border-destructive'
              : 'bg-primary text-primary-foreground'
          }`}
        >
          {criticalCount} {criticalCount === 1 ? 'error' : 'errors'}
        </span>
      </div>

      <div className="p-4 flex flex-col gap-3">
        <div className="flex flex-col gap-2.5">
          {safety.length === 0 ? (
            <div className="bench-panel-enter flex items-center gap-2.5 p-3 bg-card border-[1.5px] border-border rounded-[4px] shadow-ll-slip font-mono text-xs">
              <CheckCircle2 className="w-4 h-4 text-signal-green shrink-0" strokeWidth={2} />
              <div>
                <span className="font-bold text-foreground block">
                  No safety issues detected
                </span>
                <span className="text-muted-foreground">
                  Passes interval, DST, and dialect checks.
                </span>
              </div>
            </div>
          ) : (
            safety.map((issue, idx) => {
              const isError = issue.severity === 'error';
              const isWarning = issue.severity === 'warning';

              return (
                <div
                  key={`${issue.severity}-${issue.field}-${idx}`}
                  data-testid={`safety-${issue.severity}`}
                  className={`bench-panel-enter p-3 border-2 font-mono text-xs shadow-ll-slip flex flex-col gap-1.5 ${
                    isError
                      ? 'bg-destructive/10 border-destructive text-destructive'
                      : isWarning
                      ? 'bg-secondary/15 border-secondary text-foreground'
                      : 'bg-card border-border text-foreground'
                  }`}
                >
                  <div className="flex items-center justify-between pb-1 border-b border-border/30">
                    <span
                      className={`font-bold text-[10px] px-1.5 py-0.5 border ${
                        isError
                          ? 'bg-destructive text-destructive-foreground border-destructive'
                          : isWarning
                          ? 'bg-secondary text-secondary-foreground border-border'
                          : 'bg-primary text-primary-foreground border-border'
                      }`}
                    >
                      {issue.severity}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Field: {issue.field}
                    </span>
                  </div>
                  <div className="flex items-start gap-2 pt-0.5">
                    {isError ? (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-destructive" strokeWidth={2} />
                    ) : isWarning ? (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-secondary-ink" strokeWidth={2} />
                    ) : (
                      <Info className="w-4 h-4 shrink-0 mt-0.5 text-muted-foreground" strokeWidth={1.75} />
                    )}
                    <span className="leading-relaxed">{issue.message}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Dialect Compatibility Badges Grid */}
        {badges.length > 0 && (
          <div className="p-3 bg-paper border-[1.5px] border-border rounded-[4px] flex flex-col gap-2">
            <span className="font-mono text-[11px] font-semibold text-muted-foreground block">
              Engine compatibility
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {badges.map((b, idx) => (
                <div
                  key={idx}
                  data-testid={b.ok ? 'badge-ok' : 'badge-bad'}
                  className="flex items-center justify-between bg-card border-[1.5px] border-border rounded-[4px] p-2 font-mono text-xs"
                >
                  <span className="font-medium text-foreground">{b.label}</span>
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 border ${
                      b.ok
                        ? 'bg-primary text-primary-foreground border-border'
                        : 'bg-destructive text-destructive-foreground border-destructive'
                    }`}
                  >
                    {b.ok ? 'OK' : 'No'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
