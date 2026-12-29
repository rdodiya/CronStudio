import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Terminal } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'The page you requested could not be found in Cron Studio.',
};

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
      <div className="w-full border-2 border-border bg-card p-8 sm:p-10 shadow-[4px_4px_0px_var(--border)] flex flex-col items-center gap-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-paper border-2 border-border font-mono text-xs font-bold text-foreground">
          <Terminal className="w-3.5 h-3.5" strokeWidth={2} />
          <span>404 · Not found</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-foreground">
          Page not found
        </h1>

        <p className="max-w-md text-sm sm:text-base text-muted-foreground leading-relaxed">
          The page you requested does not exist or may have moved.
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 h-10 px-4 bg-primary text-primary-foreground border-2 border-border font-mono text-xs font-bold shadow-[2px_2px_0px_var(--border)] bench-btn"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Return to Cron Studio</span>
          </Link>
          <Link
            href="/explain/"
            className="inline-flex items-center gap-2 h-10 px-4 bg-paper hover:bg-muted text-foreground border-2 border-border font-mono text-xs font-bold shadow-[2px_2px_0px_var(--border)] bench-btn"
          >
            <span>Open workbench</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
