'use client';

import React from 'react';
import Link from 'next/link';
import { CronProvider } from '@/context/CronContext';
import { useCron } from '@/hooks/useCron';
import { DialectSelector } from '@/components/dialect-selector';
import { TimezoneSelector } from '@/components/timezone-selector';
import { ThemeToggle } from '@/components/theme-toggle';
import { ShareUrl } from '@/components/share-url';
import { CronInput } from '@/components/cron-input';
import { VisualBuilder } from '@/components/visual-builder';
import { ExplanationPanel } from '@/components/explanation-panel';
import { SafetyChecks } from '@/components/safety-checks';
import { ExportPanel } from '@/components/export-panel';
import { FrequencySummary } from '@/components/frequency-summary';
import { Timeline } from '@/components/timeline';
import { Calendar } from '@/components/calendar';
import { NextRunsTable } from '@/components/next-runs-table';
import { Terminal, Shield, Share2, AlertCircle, ArrowLeft } from 'lucide-react';

function CronWorkbench() {
  const { state, nowIssue, liveParse, analysis } = useCron();

  const errorCount = analysis.safety.filter((s) => s.severity === 'error').length;
  const warningCount = analysis.safety.filter((s) => s.severity === 'warning').length;

  const statusBadge = !state.expr.trim()
    ? {
        label: 'Empty expression',
        className: 'bg-paper-dark text-muted-foreground',
      }
    : !liveParse.ok || errorCount > 0
    ? {
        label: 'Syntax or safety error',
        className: 'bg-destructive text-destructive-foreground border-destructive',
      }
    : warningCount > 0
    ? {
        label: `Valid (${warningCount} warning${warningCount === 1 ? '' : 's'})`,
        className: 'bg-secondary text-secondary-foreground',
      }
    : {
        label: 'Valid schedule',
        className: 'bg-primary text-primary-foreground',
      };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans">
      {/* Top Running Header */}
      <header className="w-full bg-card border-b-2 border-border sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-4 lg:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/"
              data-testid="back-to-landing-btn"
              className="flex items-center gap-1.5 h-8 px-2.5 bg-paper hover:bg-muted border-2 border-border font-mono text-xs font-semibold text-foreground shadow-[2px_2px_0px_var(--border)] bench-btn shrink-0"
              title="Return to landing page"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
              <span className="hidden sm:inline">Overview</span>
            </Link>

            <div className="h-8 px-2 sm:px-2.5 bg-primary text-primary-foreground border-2 border-border flex items-center gap-1.5 shadow-[2px_2px_0px_var(--border)] shrink-0">
              <Terminal className="w-4 h-4" strokeWidth={2} />
              <span className="font-mono font-bold text-sm tracking-tight">
                CRON_STUDIO
              </span>
            </div>
            <span className="hidden sm:inline-block font-mono text-[11px] font-semibold px-2 py-0.5 bg-foreground text-background">
              Workbench
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="hidden xl:flex items-center gap-1.5 h-8 px-2.5 bg-paper border-2 border-border font-mono text-[11px] text-muted-foreground">
              <Shield className="w-3.5 h-3.5 text-signal-green" strokeWidth={1.75} />
              <span>Local only · Zero telemetry</span>
            </div>

            <ShareUrl />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Workbench Container */}
      <main className="max-w-[1600px] w-full mx-auto px-3 sm:px-4 lg:px-6 py-5 flex flex-col gap-6">
        {/* Share Hydration Banner */}
        {state.fromShare && liveParse.ok && (
          <div
            data-testid="share-banner"
            className="bench-banner-enter flex items-center gap-2.5 p-3 border-2 border-border bg-primary text-primary-foreground font-mono text-xs font-semibold shadow-[2px_2px_0px_var(--border)]"
          >
            <Share2 className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span>
              Loaded from shared link &middot; Dialect: {state.dialect} &middot; Timezone: {state.tz}
            </span>
          </div>
        )}

        {/* Invalid Now Override Alert */}
        {nowIssue && (
          <div className="bench-banner-enter flex items-center gap-2.5 p-3 border-2 border-secondary bg-secondary/15 text-foreground font-mono text-xs font-medium shadow-[2px_2px_0px_var(--border)]">
            <AlertCircle className="w-4 h-4 shrink-0 text-secondary-ink" strokeWidth={2} />
            <span>{nowIssue}</span>
          </div>
        )}

        {/* Global Control Bar */}
        <section className="w-full bg-paper border-2 border-border p-3 lg:px-4 flex flex-wrap items-center justify-between gap-3 shadow-[3px_3px_0px_var(--border)]">
          <div className="flex flex-wrap items-center gap-3">
            <DialectSelector />
            <TimezoneSelector />
          </div>
          <div className="flex items-center gap-2 font-mono text-xs font-semibold">
            <span
              data-testid="workbench-status"
              className={`px-2.5 py-1 border-2 border-border shadow-[2px_2px_0px_var(--border)] transition-colors ${statusBadge.className}`}
            >
              {statusBadge.label}
            </span>
          </div>
        </section>

        {/* Natural Language Specification Banner */}
        <ExplanationPanel />

        {/* Raw Cron Input & Frequency KPIs */}
        <div className="flex flex-col gap-6">
          <CronInput />
          <FrequencySummary />
        </div>

        {/* Two-Column Workbench Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <VisualBuilder />
            <SafetyChecks />
          </div>

          <div className="lg:col-span-6 flex flex-col gap-6">
            <Timeline />
            <Calendar />
          </div>
        </div>

        {/* Full-Width Exporters & Upcoming Runs Ledger */}
        <ExportPanel />
        <NextRunsTable />
      </main>

      {/* Footer */}
      <footer className="border-t-2 border-border py-5 mt-8 bg-card text-xs text-muted-foreground">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-foreground font-medium">
            <Shield className="w-4 h-4 text-signal-green shrink-0" strokeWidth={1.75} />
            <span>Client-side only — schedules never leave your browser</span>
          </div>
          <p className="font-mono">
            Cron Studio &middot; MIT License
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function ExplainPage() {
  return (
    <CronProvider>
      <CronWorkbench />
    </CronProvider>
  );
}
