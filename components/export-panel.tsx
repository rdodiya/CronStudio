'use client';

import React, { useMemo } from 'react';
import { useCron } from '@/hooks/useCron';
import { exportAs, ExportFormat } from '@/lib/cron/exporter';
import { CopyButton } from './copy-button';
import { AlertTriangle, Terminal } from 'lucide-react';

const FORMATS: { id: ExportFormat; label: string }[] = [
  { id: 'kubernetes', label: 'Kubernetes' },
  { id: 'github', label: 'GitHub Actions' },
  { id: 'vercel', label: 'Vercel' },
  { id: 'eventbridge', label: 'AWS EventBridge' },
  { id: 'cloudflare-toml', label: 'Cloudflare TOML' },
  { id: 'cloudflare-jsonc', label: 'Cloudflare JSONC' },
];

export function ExportPanel() {
  const { state, dispatch, liveParse, analysis } = useCron();

  const handleTabClick = (format: ExportFormat) => {
    dispatch({ type: 'SET_FORMAT', format });
  };

  const exported = useMemo(() => {
    if (!liveParse.ok || !analysis.explanation) {
      return { text: '', warnings: [] };
    }
    const currentSchedule =
      liveParse.ok && 'schedule' in liveParse ? liveParse.schedule : null;
    if (!currentSchedule) {
      return { text: '', warnings: [] };
    }

    return exportAs(state.format, {
      expr: state.expr,
      dialect: state.dialect,
      tz: state.tz,
      schedule: currentSchedule,
      explanation: analysis.explanation,
    });
  }, [state.format, state.expr, state.dialect, state.tz, liveParse, analysis.explanation]);

  if (!state.expr.trim()) {
    return (
      <div className="border-[1.5px] border-border rounded-[4px] bg-card p-4 shadow-ll-paper font-mono">
        <div className="flex items-center gap-2 mb-2 pb-2 border-b-[1.5px] border-border/70">
          <Terminal className="w-4 h-4 text-foreground" strokeWidth={1.75} />
          <h2 className="text-xs font-bold text-foreground">
            Export snippets
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Empty expression. Enter a cron expression above to generate snippets.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-paper">
      {/* Header */}
      <div className="p-3 border-b-[1.5px] border-border/70 bg-paper flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-foreground" strokeWidth={1.75} />
          <h2 className="font-mono text-xs font-bold text-foreground">
            Export snippets
          </h2>
        </div>
        {exported.text && (
          <CopyButton
            key={state.format}
            text={exported.text}
            label={`Copy ${state.format}`}
            testId={`copy-${state.format}`}
          />
        )}
      </div>

      <div className="p-4 flex flex-col gap-3 font-mono">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Export format">
          {FORMATS.map((f) => {
            const isSelected = state.format === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`export-tab-${f.id}`}
                onClick={() => handleTabClick(f.id)}
                className={`px-2.5 py-1 text-xs font-semibold border-[1.5px] border-border rounded-[4px] shadow-ll-slip bench-btn ${
                  isSelected
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card text-foreground hover:bg-muted'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {exported.warnings.length > 0 && (
          <div
            data-testid="export-warning"
            className="bench-panel-enter flex flex-col gap-1 p-2.5 bg-secondary/15 border-2 border-secondary text-foreground text-xs"
          >
            {exported.warnings.map((w, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-secondary-ink shrink-0 mt-0.5" strokeWidth={2} />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}

        <div
          key={state.format}
          className="bench-panel-enter relative border-[1.5px] border-border rounded-[4px] bg-paper-dark p-3 overflow-x-auto"
        >
          <pre
            data-testid="export-output"
            className="font-mono text-xs text-foreground leading-relaxed"
          >
            {exported.text}
          </pre>
        </div>
      </div>
    </div>
  );
}
