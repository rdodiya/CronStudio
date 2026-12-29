import React from 'react';
import type { Metadata } from 'next';
import { LandingView } from '@/components/landing-view';
import { serializeJsonLd } from '@/components/faq-jsonld';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

const webAppSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Cron Studio',
  url: 'https://cronstudio.rdodiya.site/',
  description:
    'Interactive browser-only cron expression editor, visual builder, plain-English explainer, multi-dialect converter (Unix, Quartz, AWS EventBridge, Kubernetes), DST safety validator, and infrastructure exporter.',
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript',
  isAccessibleForFree: true,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  featureList: [
    'Plain-English cron expression explainer',
    'Unix, Quartz, Kubernetes, and AWS EventBridge dialect support',
    'Daylight Saving Time (DST) safety checks',
    'Interactive timeline, calendar preview, and next run calculator',
    'Export to Kubernetes CronJob YAML, GitHub Actions, Vercel, AWS EventBridge, Cloudflare Workers TOML, and Cloudflare Workers JSONC',
    '100% browser-only execution with shareable URL state',
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(webAppSchema) }}
      />
      <LandingView />
    </>
  );
}
