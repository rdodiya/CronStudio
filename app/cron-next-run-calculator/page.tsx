import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { FAQS } from '@/lib/seo/faqs';
import { FaqJsonLd } from '@/components/faq-jsonld';
import { Calendar, ArrowLeft, ArrowRight, HelpCircle, CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Cron Next Run Calculator — Calculate Upcoming Execution Times',
  description:
    'Calculate the next 25, 50, or 100 execution dates for any cron schedule with local and UTC times side-by-side and Daylight Saving Time shift warnings.',
  alternates: {
    canonical: '/cron-next-run-calculator/',
  },
};

export default function CronNextRunCalculatorPage() {
  const faqs = FAQS['/cron-next-run-calculator'] || [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-10 bench-enter">
        <FaqJsonLd faqs={faqs} />

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 h-8 px-2.5 bg-card border-[1.5px] border-border rounded-[4px] font-mono text-xs font-semibold shadow-ll-slip bench-btn"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
          <span>Overview</span>
        </Link>

        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-primary text-primary-foreground border-[1.5px] border-border rounded-[4px] font-mono text-xs font-semibold shadow-ll-slip">
            <Calendar className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Execution date calculator</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] leading-tight">
            Cron next run calculator
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed max-w-[65ch]">
            Project up to 100 upcoming execution times across any IANA timezone with side-by-side UTC comparison.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Frequently calculated schedules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { expr: '0 9 * * 1-5', title: 'Weekdays at 9:00', text: 'Daily business morning triggers' },
              { expr: '*/30 * * * *', title: 'Half-hourly jobs', text: 'Twice an hour cadence' },
              { expr: '0 0 1 1 *', title: 'Annual New Year run', text: 'Jan 1 midnight execution' },
              { expr: '0 12 * * 6,0', title: 'Weekend midday tasks', text: 'Noon on Saturday and Sunday' },
            ].map((item) => (
              <div
                key={item.expr}
                className="p-4 border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-card space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm">{item.title}</span>
                  <Link
                    href={`/explain/?expr=${encodeURIComponent(item.expr)}&dialect=unix`}
                    className="font-mono text-xs text-primary-ink font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    Calculate <ArrowRight className="w-3 h-3" strokeWidth={2} />
                  </Link>
                </div>
                <code className="text-xs font-mono font-semibold block bg-paper border border-border p-2 tabular-nums">
                  {item.expr}
                </code>
                <p className="text-xs text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="p-6 border-[1.5px] border-border rounded-[4px] bg-primary text-primary-foreground shadow-ll-paper flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold">Inspect interactive timeline and calendar</h2>
            <p className="text-sm text-primary-foreground/85 max-w-[52ch]">
              Project runs onto a 7-, 14-, or 30-day timeline and monthly matrix to spot gaps or run spikes.
            </p>
          </div>
          <Link
            href="/explain/"
            className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-card text-foreground border-[1.5px] border-border rounded-[4px] font-mono text-xs font-bold shadow-ll-slip bench-btn shrink-0"
          >
            Open calculator <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-primary-ink" strokeWidth={1.75} />
            <h2 className="text-xl font-bold">Frequently asked questions</h2>
          </div>
          <div className="divide-y-2 divide-border border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-card">
            {faqs.map((f, i) => (
              <div key={i} className="p-5 space-y-2">
                <h3 className="text-sm font-bold flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-signal-green shrink-0 mt-0.5" strokeWidth={2} />
                  <span>{f.q}</span>
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed pl-6">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
