'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useCron } from '@/hooks/useCron';
import { toShareQuery } from '@/lib/share';
import { Share2, Check, AlertCircle } from 'lucide-react';

export function ShareUrl() {
  const { state } = useCron();
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleShare = async () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    try {
      const query = toShareQuery({
        expr: state.expr,
        dialect: state.dialect,
        tz: state.tz,
        format: state.format,
        now: state.nowOverride,
      });

      const baseUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}${window.location.pathname}`
          : 'https://cronstudio.rdodiya.site/explain/';

      const fullUrl = `${baseUrl}${query}`;

      if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(fullUrl);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
    timerRef.current = setTimeout(() => setStatus('idle'), 2000);
  };

  return (
    <>
      <button
        type="button"
        data-testid="copy-share-link"
        onClick={handleShare}
        title="Copy shareable link with current configuration"
        aria-label={
          status === 'copied'
            ? 'Link copied'
            : status === 'error'
            ? 'Failed to copy link'
            : 'Copy shareable link'
        }
        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 border-2 border-border font-mono text-xs font-semibold shadow-[2px_2px_0px_var(--border)] bench-btn ${
          status === 'copied'
            ? 'bg-primary text-primary-foreground'
            : status === 'error'
            ? 'bg-destructive text-destructive-foreground border-destructive'
            : 'bg-card hover:bg-muted text-foreground'
        }`}
      >
        {status === 'copied' ? (
          <>
            <Check className="w-3.5 h-3.5" strokeWidth={2} />
            <span className="hidden sm:inline">Link copied</span>
          </>
        ) : status === 'error' ? (
          <>
            <AlertCircle className="w-3.5 h-3.5" strokeWidth={2} />
            <span className="hidden sm:inline">Copy failed</span>
          </>
        ) : (
          <>
            <Share2 className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Share URL</span>
          </>
        )}
      </button>
      <div role="status" aria-live="polite" className="sr-only">
        {status === 'copied'
          ? 'Shareable link copied to clipboard'
          : status === 'error'
          ? 'Could not copy shareable link'
          : ''}
      </div>
    </>
  );
}
