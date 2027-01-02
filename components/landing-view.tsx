'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Terminal,
  Clock,
  Globe,
  ArrowRight,
  SlidersHorizontal,
  Code2,
  Calendar,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { parse, explain } from '@/lib/cron/index';
import { Dialect } from '@/lib/cron/types';
import { ThemeToggle } from './theme-toggle';
import { triggerNavLoader } from './nav-loader';
import { SiteFooter } from './site-footer';

interface PreviewSample {
  id: string;
  label: string;
  expr: string;
  dialect: Dialect;
  tz: string;
  bars: number[];
}

const PREVIEW_SAMPLES: PreviewSample[] = [
  {
    id: 'weekdays',
    label: 'Weekdays',
    expr: '0 9 * * 1-5',
    dialect: 'unix',
    tz: 'UTC',
    bars: [0, 75, 75, 75, 75, 75, 0],
  },
  {
    id: 'biz',
    label: '15m Window',
    expr: '*/15 9-18 * * 1-5',
    dialect: 'unix',
    tz: 'UTC',
    bars: [0, 100, 100, 100, 100, 100, 0],
  },
  {
    id: 'monthly',
    label: 'Monthly',
    expr: '0 0 1 * *',
    dialect: 'unix',
    tz: 'UTC',
    bars: [20, 12, 12, 95, 12, 12, 12],
  },
  {
    id: 'quartz',
    label: 'Quartz',
    expr: '0 0 12 ? * 6#3',
    dialect: 'quartz',
    tz: 'UTC',
    bars: [0, 0, 0, 0, 0, 88, 0],
  },
];

const WEEK_INITIALS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const COMMON_SCHEDULES = [
  {
    expr: '0 9 * * 1-5',
    meaning: 'At 09:00, Monday through Friday',
    dialect: 'unix' as Dialect,
    dialectLabel: 'Unix',
    frequency: '5 / week',
  },
  {
    expr: '*/15 9-18 * * 1-5',
    meaning: 'Every 15 minutes, 09:00 to 18:59, Mon to Fri',
    dialect: 'unix' as Dialect,
    dialectLabel: 'Unix',
    frequency: '200 / week',
  },
  {
    expr: '0 0 * * *',
    meaning: 'At 00:00 every day',
    dialect: 'unix' as Dialect,
    dialectLabel: 'Unix / K8s',
    frequency: '365 / year',
  },
  {
    expr: '0 0 1 * *',
    meaning: 'At 00:00 on day 1 of the month',
    dialect: 'unix' as Dialect,
    dialectLabel: 'Unix',
    frequency: '12 / year',
  },
  {
    expr: '0 0 9 ? * 2-6 *',
    meaning: 'At 09:00:00, Monday through Friday',
    dialect: 'quartz' as Dialect,
    dialectLabel: 'Quartz',
    frequency: '5 / week',
  },
  {
    expr: '0 0 12 ? * MON *',
    meaning: 'At 12:00:00 on Monday',
    dialect: 'quartz' as Dialect,
    dialectLabel: 'Quartz',
    frequency: '52 / year',
  },
  {
    expr: '0 0 1 1 *',
    meaning: 'At 00:00 on January 1',
    dialect: 'unix' as Dialect,
    dialectLabel: 'Unix',
    frequency: '1 / year',
  },
];

const CAPABILITIES = [
  {
    title: 'Plain-English translator',
    body: 'Breaks seconds, minutes, hours, month days, weekdays, and years into plain English with dialect-specific behavior notes.',
    href: '/explain/?expr=*%2F15+9-18+*+*+1-5&dialect=unix&tz=UTC',
    linkLabel: 'Inspect business hours',
    icon: BookOpen,
    swatch: 'bg-primary text-primary-foreground',
    cardSurface: 'bg-index-card',
  },
  {
    title: 'DST safety linter',
    body: 'Flags spring-forward gaps that never execute, fall-back hours that fire ambiguously, and sub-minute API throttling risks.',
    href: '/explain/?expr=30+2+*+*+*&dialect=unix&tz=America%2FNew_York',
    linkLabel: 'Inspect DST gap',
    icon: Clock,
    swatch: 'bg-card text-foreground',
    cardSurface: 'll-sticky-yellow',
  },
  {
    title: 'Multi-dialect transpiler',
    body: 'Switch between Unix 5-field, Quartz 6/7-field, AWS EventBridge, and Kubernetes CronJob syntax with mutual-exclusion handling.',
    href: '/explain/?expr=0+0+9+%3F+*+2-6+*&dialect=quartz&tz=UTC',
    linkLabel: 'Inspect Quartz syntax',
    icon: Globe,
    swatch: 'bg-tertiary text-tertiary-foreground',
    cardSurface: 'bg-index-card',
  },
  {
    title: 'Visual builder and presets',
    body: 'Configure minutes, hourly, daily, weekly, or monthly schedules with two-way sync back to the raw expression editor.',
    href: '/explain/?expr=0+12+*+*+1-5&dialect=unix&tz=UTC',
    linkLabel: 'Open visual builder',
    icon: SlidersHorizontal,
    swatch: 'bg-card text-foreground',
    cardSurface: 'll-sticky-green',
  },
  {
    title: 'Timeline and calendar matrix',
    body: 'Plot trigger density across 7, 14, or 30 days alongside a monthly matrix comparing local timezone and UTC execution.',
    href: '/explain/?expr=0+0+1%2C15+*+*&dialect=unix&tz=UTC',
    linkLabel: 'Inspect bi-monthly view',
    icon: Calendar,
    swatch: 'bg-card text-foreground',
    cardSurface: 'll-sticky-blue',
  },
  {
    title: 'Infrastructure exporters',
    body: 'Copy safely escaped manifests for Kubernetes CronJobs, GitHub Actions, AWS EventBridge, Vercel, and Cloudflare Workers.',
    href: '/explain/?expr=0+0+*+*+*&dialect=unix&tz=UTC',
    linkLabel: 'Export daily schedule',
    icon: Code2,
    swatch: 'bg-primary text-primary-foreground',
    cardSurface: 'bg-index-card',
  },
];

export function LandingView() {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string>(PREVIEW_SAMPLES[0].id);

  const activeSample = useMemo(
    () => PREVIEW_SAMPLES.find((s) => s.id === selectedId) ?? PREVIEW_SAMPLES[0],
    [selectedId]
  );

  const previewData = useMemo(() => {
    const parsed = parse(activeSample.expr, activeSample.dialect);
    if (!parsed.ok || !('schedule' in parsed)) return null;
    return explain(parsed.schedule, activeSample.dialect, activeSample.tz);
  }, [activeSample]);

  const previewTokens = useMemo(() => {
    const parts = activeSample.expr.trim().split(/\s+/);
    const labels =
      activeSample.dialect === 'quartz'
        ? ['SEC', 'MIN', 'HOUR', 'DOM', 'MON', 'DOW']
        : ['MIN', 'HOUR', 'DOM', 'MON', 'DOW'];
    return parts.slice(0, labels.length).map((value, idx) => ({
      label: labels[idx],
      value,
      active: value !== '*' && value !== '?',
    }));
  }, [activeSample]);

  const openSchedule = (expr: string, dialect: Dialect = 'unix') => {
    triggerNavLoader('Opening workbench');
    router.push(
      `/explain/?expr=${encodeURIComponent(expr)}&dialect=${dialect}&tz=UTC`
    );
  };

  return (
    <div className="min-h-screen flex flex-col text-foreground font-sans">
      {/* Top header */}
      <header className="w-full bg-card border-b-[1.5px] border-border shadow-ll-slip sticky top-0 z-50">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 px-3 rounded-[3px] bg-primary text-primary-foreground border-[1.5px] border-border flex items-center gap-2 shadow-ll-slip shrink-0">
              <Terminal className="w-4 h-4" strokeWidth={2} />
              <span className="font-bold text-sm tracking-tight">
                CRON_STUDIO
              </span>
            </div>
            <span className="px-1.5 py-0.5 rounded-full border border-border bg-slip text-[11px] font-bold text-foreground hidden sm:inline tabular-nums">
              v1.2
            </span>
            <span className="hidden md:inline-block text-xs text-muted-foreground pl-3 border-l border-border/50 truncate">
              Browser-only schedule compiler and safety linter
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <nav className="hidden lg:flex items-center gap-4 text-xs font-bold text-muted-foreground mr-2">
              <Link
                href="/cron-expression-explainer"
                className="hover:text-ink-you transition-colors"
              >
                Explainer
              </Link>
              <Link
                href="/quartz-cron-generator"
                className="hover:text-ink-you transition-colors"
              >
                Quartz
              </Link>
              <Link
                href="/kubernetes-cronjob-schedule-generator"
                className="hover:text-ink-you transition-colors"
              >
                Kubernetes
              </Link>
            </nav>
            <Link
              href="/explain/"
              data-testid="landing-launch-btn"
              className="flex items-center gap-1.5 h-8 px-3 rounded-[3px] bg-primary text-primary-foreground border-[1.5px] border-border text-xs font-bold shadow-ll-slip bench-btn"
            >
              <span>Open workbench</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 flex flex-col gap-16">
        {/* Hero section */}
        <section
          className="bench-enter grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8"
          style={{ '--stagger': 0 } as React.CSSProperties}
        >
          <div className="lg:col-span-7 ll-ruled ll-tape-strip rounded-[4px] border-[1.5px] border-border p-6 pl-10 lg:p-10 lg:pl-12 flex flex-col justify-between gap-8">
            <div className="flex flex-col gap-5">
              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-[-0.02em] leading-[1.08] text-foreground text-balance">
                Verify every cron schedule{' '}
                <span className="ll-highlight">before it runs</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-[58ch]">
                Compile Unix, Quartz, AWS EventBridge, and Kubernetes cron expressions in your browser. Inspect plain-English breakdowns, catch daylight saving gaps, and export escaped manifests with zero telemetry.
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold text-muted-foreground pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-signal-green" strokeWidth={2.25} />
                  100% client-side
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-signal-green" strokeWidth={2.25} />
                  7 scheduler dialects
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-signal-green" strokeWidth={2.25} />
                  DST gap detection
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-6 border-t border-rule-blue/50">
              <Link
                href={`/explain/?expr=${encodeURIComponent(activeSample.expr)}&dialect=${activeSample.dialect}&tz=${activeSample.tz}`}
                data-testid="hero-explain-btn"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-[3px] bg-primary text-primary-foreground border-[1.5px] border-border text-sm font-bold shadow-ll-slip bench-btn"
              >
                <span>Explain in workbench</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </Link>

              <Link
                href="/explain/?expr=0+0+1+*+*&dialect=unix&tz=UTC"
                className="inline-flex items-center gap-2 h-11 px-4 rounded-[3px] bg-slip hover:bg-muted text-foreground border-[1.5px] border-border text-sm font-bold shadow-ll-slip bench-btn"
              >
                <Code2 className="w-4 h-4" strokeWidth={1.75} />
                <span className="font-mono text-xs">Try 0 0 1 * *</span>
              </Link>
            </div>
          </div>

          {/* Interactive Live Preview Graph-Paper Card */}
          <div className="lg:col-span-5 ll-graph ll-tape-strip rounded-[4px] flex flex-col justify-between p-5 border-[1.5px] border-border">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border/35">
                <span className="text-xs font-bold text-foreground">
                  Live expression preview
                </span>
                <div
                  className="flex flex-wrap gap-1"
                  role="tablist"
                  aria-label="Sample cron expressions"
                >
                  {PREVIEW_SAMPLES.map((sample) => {
                    const isSelected = sample.id === activeSample.id;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedId(sample.id)}
                        className={`px-2 py-1 rounded-full text-[10px] sm:text-[11px] font-bold border border-border bench-btn ${
                          isSelected
                            ? 'bg-sticky-green text-foreground shadow-ll-slip'
                            : 'bg-slip text-foreground hover:bg-muted'
                        }`}
                      >
                        {sample.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                key={activeSample.id}
                className="bench-panel-enter flex flex-col gap-3"
              >
                <div className="p-3.5 rounded-[4px] bg-slip border-[1.5px] border-border shadow-ll-slip font-mono">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                    <span>Expression ({activeSample.dialect})</span>
                    <span className="px-2 py-0.5 rounded-[2px] border border-signal-green text-signal-green font-sans text-[10px] ll-stamp">
                      Valid
                    </span>
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-ink-you tracking-wider tabular-nums">
                    {activeSample.expr}
                  </div>
                </div>

                {/* Plain English Translation */}
                <div className="p-3.5 rounded-[4px] ll-sticky-yellow border-[1.5px] border-border flex flex-col gap-1">
                  <span className="text-[11px] font-bold text-muted-foreground">
                    Plain English
                  </span>
                  <div className="text-base sm:text-lg font-bold leading-snug text-foreground">
                    {previewData?.summary ?? 'Valid cron schedule'}
                  </div>
                </div>

                {/* Token Anatomy */}
                <div
                  className={`grid gap-1.5 text-center font-mono ${
                    previewTokens.length === 6 ? 'grid-cols-6' : 'grid-cols-5'
                  }`}
                >
                  {previewTokens.map((tok, i) => (
                    <div
                      key={`${tok.label}-${i}`}
                      className={`rounded-[3px] border border-border p-1.5 shadow-ll-slip ${
                        tok.active ? 'bg-sticky-blue/70' : 'bg-slip'
                      }`}
                    >
                      <span className="text-[10px] font-bold text-muted-foreground block">
                        {tok.label}
                      </span>
                      <span className="text-sm font-bold text-ink-you tabular-nums">
                        {tok.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Mini weekly dispersion barcode */}
                <div className="p-3 rounded-[4px] bg-slip border border-border/70">
                  <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground mb-2">
                    <span>Weekly pulse</span>
                    <span className="tabular-nums">7-day pattern</span>
                  </div>
                  <div className="grid grid-cols-7 gap-1.5 items-end h-10">
                    {activeSample.bars.map((height, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-1 h-full justify-end">
                        <div className="w-full h-7 flex items-end rounded-[2px] bg-paper-dark/60 overflow-hidden">
                          <div
                            className={`w-full rounded-t-[2px] bench-bar ${
                              height > 0 ? 'bg-primary border-t border-border/60' : 'bg-transparent'
                            }`}
                            style={
                              {
                                height: `${height}%`,
                                '--bar-i': idx,
                              } as React.CSSProperties
                            }
                          />
                        </div>
                        <span className="font-mono text-[9px] text-muted-foreground">
                          {WEEK_INITIALS[idx]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <Link
              href={`/explain/?expr=${encodeURIComponent(activeSample.expr)}&dialect=${activeSample.dialect}&tz=${activeSample.tz}`}
              className="mt-4 w-full h-10 rounded-[3px] bg-slip hover:bg-primary hover:text-primary-foreground border-[1.5px] border-border text-xs font-bold shadow-ll-slip bench-btn flex items-center justify-center gap-2"
            >
              <span>Inspect full run table</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </Link>
          </div>
        </section>

        {/* Capabilities grid */}
        <section className="bench-scroll-reveal flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b-[1.5px] border-border/60">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-foreground">
              Built for production scheduling
            </h2>
            <span className="text-xs font-bold text-foreground/75">
              Runs locally in your browser
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className={`bench-card ll-tape-top rounded-[4px] border-[1.5px] border-border ${cap.cardSurface} p-6 flex flex-col justify-between gap-5 shadow-ll-card`}
                  style={{ '--stagger': idx } as React.CSSProperties}
                >
                  <div className="flex flex-col gap-3">
                    <div
                      className={`w-10 h-10 rounded-[4px] ${cap.swatch} border-[1.5px] border-border flex items-center justify-center shadow-ll-slip`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={1.75} />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">
                      {cap.title}
                    </h3>
                    <p className="text-sm text-foreground/80 leading-relaxed">
                      {cap.body}
                    </p>
                  </div>
                  <Link
                    href={cap.href}
                    className="text-xs font-bold text-ink-you hover:underline inline-flex items-center gap-1.5 pt-3 border-t border-border/25 transition-colors"
                  >
                    <span>{cap.linkLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* Common schedules table */}
        <section className="bench-scroll-reveal ll-tape-strip flex flex-col gap-4 rounded-[4px] border-[1.5px] border-border bg-card p-6 shadow-ll-paper">
          <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b-[1.5px] border-border/60">
            <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-foreground">
              Common schedule formulas
            </h2>
            <span className="text-xs font-medium text-muted-foreground">
              Select a row to open in the workbench
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-paper text-foreground border-b-[1.5px] border-border text-xs">
                <tr>
                  <th className="py-3 px-3 border-r border-rule-blue/40 font-bold">
                    Expression
                  </th>
                  <th className="py-3 px-3 border-r border-rule-blue/40 font-bold">
                    Meaning
                  </th>
                  <th className="py-3 px-3 border-r border-rule-blue/40 font-bold">
                    Dialect
                  </th>
                  <th className="py-3 px-3 border-r border-rule-blue/40 font-bold text-right">
                    Cadence
                  </th>
                  <th className="py-3 px-3 font-bold text-center">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-blue/35">
                {COMMON_SCHEDULES.map((row) => (
                  <tr
                    key={`${row.dialect}-${row.expr}`}
                    onClick={() => openSchedule(row.expr, row.dialect)}
                    className="hover:bg-sticky-yellow/45 cursor-pointer bench-row"
                  >
                    <td className="py-3 px-3 border-r border-rule-blue/25 font-mono text-xs font-bold whitespace-nowrap">
                      <code className="bg-slip text-ink-you px-2 py-0.5 rounded-[3px] border border-border/70">
                        {row.expr}
                      </code>
                    </td>
                    <td className="py-3 px-3 border-r border-rule-blue/25 font-medium text-foreground">
                      {row.meaning}
                    </td>
                    <td className="py-3 px-3 border-r border-rule-blue/25 text-xs font-bold text-muted-foreground whitespace-nowrap">
                      {row.dialectLabel}
                    </td>
                    <td className="py-3 px-3 border-r border-rule-blue/25 font-mono text-xs text-muted-foreground text-right tabular-nums whitespace-nowrap">
                      {row.frequency}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openSchedule(row.expr, row.dialect);
                        }}
                        className="px-3 py-1 rounded-[3px] bg-primary text-primary-foreground text-xs font-bold border-[1.5px] border-border shadow-ll-slip bench-btn"
                      >
                        Explain
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="bench-scroll-reveal ll-tape-strip rounded-[4px] p-8 lg:p-10 bg-primary text-primary-foreground border-[1.5px] border-border shadow-ll-paper flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] leading-tight">
              Test your schedule against real DST transitions
            </h2>
            <p className="text-sm sm:text-base text-primary-foreground/90 leading-relaxed">
              No accounts, no cookies, no outbound requests. Open the workbench and paste any cron expression.
            </p>
          </div>

          <Link
            href="/explain/"
            data-testid="bottom-launch-workbench"
            className="h-12 px-6 rounded-[3px] bg-slip text-foreground hover:bg-sticky-yellow border-[1.5px] border-border text-sm font-bold shadow-ll-slip bench-btn shrink-0 inline-flex items-center justify-center gap-2"
          >
            <span>Launch workbench</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
        </section>
      </main>

      {/* Footer */}
      <SiteFooter maxWidthClass="max-w-[1440px]" paddingClass="py-6" />
    </div>
  );
}
