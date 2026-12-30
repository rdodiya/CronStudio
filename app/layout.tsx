import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import localFont from 'next/font/local';
import './globals.css';
import { RegisterSw } from '@/components/register-sw';
import { ScrollChrome } from '@/components/scroll-chrome';
import { NavLoader } from '@/components/nav-loader';

const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-geist-sans',
  weight: '100 900',
  display: 'swap',
});
const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
  weight: '100 900',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f3ef' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0c0e' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL('https://cronstudio.rdodiya.site'),
  title: {
    default: 'Cron Studio — Cron Compiler, Explainer & Safety Workbench',
    template: '%s | Cron Studio',
  },
  description:
    'Interactive cron schedule editor, visual builder, plain-English translator, multi-dialect support (Unix, Quartz, AWS, Kubernetes), DST-aware validator, and infrastructure exporters.',
  keywords: [
    'cron',
    'cron expression',
    'cron job',
    'crontab',
    'quartz cron',
    'kubernetes cronjob',
    'aws eventbridge cron',
    'cron schedule generator',
    'cron translator',
  ],
  authors: [{ name: 'Cron Studio' }],
  referrer: 'strict-origin-when-cross-origin',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://cronstudio.rdodiya.site/',
    siteName: 'Cron Studio',
    title: 'Cron Studio — Cron Compiler, Explainer & Safety Workbench',
    description:
      'Browser-only cron schedule editor, explainer, visual timeline, daylight saving safety validator, and multi-platform exporter.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Cron Studio — Cron Compiler, Explainer & Safety Workbench',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cron Studio — Cron Compiler, Explainer & Safety Workbench',
    description:
      'Browser-only cron schedule editor, explainer, visual timeline, daylight saving safety validator, and multi-platform exporter.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('cs.theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background text-foreground`}
      >
        <RegisterSw />
        <ScrollChrome />
        <Suspense fallback={null}>
          <NavLoader />
        </Suspense>
        {children}
        {/* Cloudflare Web Analytics */}
        <script
          type="module"
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "8e04a212935f4caea28ab6ff0f763c54"}'
        />
      </body>
    </html>
  );
}
