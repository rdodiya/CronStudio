import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { FAQS } from '@/lib/seo/faqs';
import { FaqJsonLd } from '@/components/faq-jsonld';
import { Cloud, ArrowLeft, ArrowRight, HelpCircle, CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'AWS EventBridge Cron & Rate Expression Generator',
  description:
    'Build and validate AWS EventBridge and CloudWatch cron(min hrs dom mon dow year) and rate(N unit) expressions with UTC compliance checks.',
  alternates: {
    canonical: '/aws-eventbridge-cron-expression/',
  },
};

export default function AwsEventBridgeCronPage() {
  const faqs = FAQS['/aws-eventbridge-cron-expression'] || [];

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
            <Cloud className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Amazon EventBridge</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] leading-tight">
            AWS EventBridge cron expression generator
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed max-w-[65ch]">
            Construct valid AWS 6-field cron and rate expressions with mandatory question mark (?) validation and strict UTC warnings.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Standard EventBridge patterns</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { expr: 'rate(5 minutes)', title: 'Every 5 minutes (rate)', text: 'Periodic recurring interval' },
              { expr: 'cron(0 8 ? * * *)', title: 'Daily at 08:00 UTC', text: 'Morning UTC trigger' },
              { expr: 'cron(0 12 ? * MON-FRI *)', title: 'Weekdays at 12:00 UTC', text: 'Business hours noon run' },
              { expr: 'cron(0 0 1 * ? *)', title: '1st of month UTC', text: 'Monthly reconciliation trigger' },
            ].map((item) => (
              <div
                key={item.expr}
                className="p-4 border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-card space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm">{item.title}</span>
                  <Link
                    href={`/explain/?expr=${encodeURIComponent(item.expr)}&dialect=eventbridge`}
                    className="font-mono text-xs text-primary-ink font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    Verify <ArrowRight className="w-3 h-3" strokeWidth={2} />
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
            <h2 className="text-lg font-bold">Format EventBridge cron rules</h2>
            <p className="text-sm text-primary-foreground/85 max-w-[52ch]">
              Check AWS syntax rules and flag accidental non-UTC timezone assumptions before deployment.
            </p>
          </div>
          <Link
            href="/explain/?dialect=eventbridge&format=eventbridge"
            className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-card text-foreground border-[1.5px] border-border rounded-[4px] font-mono text-xs font-bold shadow-ll-slip bench-btn shrink-0"
          >
            Open EventBridge mode <ArrowRight className="w-4 h-4" strokeWidth={2} />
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
