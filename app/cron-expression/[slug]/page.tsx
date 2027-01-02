import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SEO_EXPRESSIONS } from '@/lib/seo/expressions';
import { parse, explain, nextRuns } from '@/lib/cron/index';
import { FaqJsonLd } from '@/components/faq-jsonld';
import { Clock, ArrowLeft, ArrowRight, Calendar, Info, ShieldCheck } from 'lucide-react';

interface Props {
  params: {
    slug: string;
  };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return SEO_EXPRESSIONS.map((item) => ({
    slug: item.slug,
  }));
}

export function generateMetadata({ params }: Props): Metadata {
  const item = SEO_EXPRESSIONS.find((e) => e.slug === params.slug);
  if (!item) return { title: 'Schedule Not Found' };

  return {
    title: `${item.title} — Schedule Explainer & Next Runs`,
    description: `${item.blurb} Full plain-English breakdown, next execution dates in UTC and local time, and platform exporters for ${item.expr}.`,
    alternates: {
      canonical: `/cron-expression/${item.slug}/`,
    },
  };
}

export default function CronExpressionSlugPage({ params }: Props) {
  const item = SEO_EXPRESSIONS.find((e) => e.slug === params.slug);
  if (!item) {
    notFound();
  }

  const p = parse(item.expr, item.dialect);
  const exp = p.ok && 'schedule' in p ? explain(p.schedule, item.dialect, 'UTC') : null;

  const fixedNow = new Date('2026-10-16T00:00:00Z');
  const sampleRuns: Date[] =
    p.ok && 'schedule' in p
      ? nextRuns(p.schedule, {
          tz: 'UTC',
          from: fixedNow,
          count: 5,
        })
      : [];

  const faqs = [
    {
      q: `What does the cron schedule "${item.expr}" mean?`,
      a: exp?.summary || item.blurb,
    },
    {
      q: `Which dialect and platforms support "${item.expr}"?`,
      a: `This expression is configured for the ${item.dialect} dialect and is compatible with standard Unix, Kubernetes, GitHub Actions, AWS, and Cloudflare Workers where supported.`,
    },
    {
      q: 'Does this schedule account for Daylight Saving Time?',
      a: 'When evaluated in local timezones that observe daylight saving shifts, runs occurring during spring-forward hour skips or fall-back repeated hours are flagged by Cron Studio safety checks.',
    },
  ];

  const workbenchHref = `/explain/?expr=${encodeURIComponent(item.expr)}&dialect=${item.dialect}`;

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
            <Clock className="w-3.5 h-3.5" strokeWidth={2} />
            <span>{item.dialect} pattern</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] leading-tight">
            {item.title}
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed max-w-[65ch]">
            {item.blurb}
          </p>
        </header>

        <div className="p-6 border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-paper space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="font-mono text-xs font-semibold text-muted-foreground">
                Expression
              </span>
              <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground tabular-nums">
                {item.expr}
              </div>
            </div>
            <Link
              href={workbenchHref}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-primary text-primary-foreground border-[1.5px] border-border rounded-[4px] font-mono text-xs font-bold shadow-ll-slip bench-btn shrink-0"
            >
              Open in workbench <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
          </div>

          {exp && (
            <div className="pt-4 border-t-[1.5px] border-border/70 space-y-1">
              <span className="font-mono text-xs font-semibold text-muted-foreground">
                Plain-English summary
              </span>
              <p className="text-base font-bold text-foreground">{exp.summary}</p>
            </div>
          )}
        </div>

        {exp && exp.fields.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Info className="w-5 h-5 text-primary-ink" strokeWidth={1.75} />
              Field-by-field breakdown
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {exp.fields.map((f, idx) => (
                <div
                  key={idx}
                  className="p-3.5 border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-slip space-y-1.5 font-mono"
                >
                  <div className="flex items-center justify-between pb-1 border-b border-border/30">
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {f.name}
                    </span>
                    <code className="text-xs font-bold bg-paper border border-border px-1.5 py-0.5 tabular-nums">
                      {f.raw}
                    </code>
                  </div>
                  <p className="text-xs text-foreground">{f.text}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {sampleRuns.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary-ink" strokeWidth={1.75} />
              Sample next runs (UTC)
            </h2>
            <div className="border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-card divide-y-2 divide-border/30">
              {sampleRuns.map((run, idx) => (
                <div
                  key={idx}
                  className="p-3 text-xs font-mono flex items-center justify-between tabular-nums"
                >
                  <span className="text-muted-foreground">Run {idx + 1}</span>
                  <span className="font-semibold">
                    {run.toISOString().replace('.000Z', ' UTC')}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Want these in your local timezone?{' '}
              <Link href={workbenchHref} className="text-primary-ink underline font-semibold">
                Open in Cron Studio
              </Link>{' '}
              to pick any IANA timezone.
            </p>
          </section>
        )}

        <div className="flex items-center gap-2 text-xs text-muted-foreground pt-4 border-t-[1.5px] border-border/70">
          <ShieldCheck className="w-4 h-4 text-signal-green shrink-0" strokeWidth={2} />
          <span>Client-side only — zero data sent to remote servers</span>
        </div>
      </div>
    </div>
  );
}
