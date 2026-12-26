'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check, AlertCircle } from 'lucide-react';

interface CopyButtonProps {
  text: string;
  label?: string;
  testId?: string;
  className?: string;
  big?: boolean;
}

export function CopyButton({
  text,
  label = 'Copy',
  testId = 'copy-button',
  className,
  big,
}: CopyButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [announced, setAnnounced] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(text);
      setStatus('copied');
      setAnnounced(`Copied ${label}`);
    } catch {
      setStatus('error');
      setAnnounced(`Could not copy ${label}`);
    }
    timerRef.current = setTimeout(() => {
      setStatus('idle');
      setAnnounced('');
    }, 2000);
  };

  return (
    <>
      <button
        type="button"
        data-testid={testId}
        onClick={handleCopy}
        aria-label={
          status === 'copied'
            ? 'Copied to clipboard'
            : status === 'error'
            ? 'Copy failed'
            : `Copy ${label}`
        }
        className={`inline-flex items-center gap-1.5 font-mono font-semibold border-2 border-border shadow-[2px_2px_0px_var(--border)] bench-btn ${
          big ? 'px-3.5 py-1.5 text-sm' : 'px-2.5 py-1 text-xs'
        } ${
          status === 'copied'
            ? 'bg-primary text-primary-foreground'
            : status === 'error'
            ? 'bg-destructive text-destructive-foreground border-destructive'
            : 'bg-card text-foreground hover:bg-primary hover:text-primary-foreground'
        } ${className || ''}`}
      >
        {status === 'copied' ? (
          <>
            <Check data-testid="copy-check" className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Copied</span>
          </>
        ) : status === 'error' ? (
          <>
            <AlertCircle className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Copy failed</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>{label}</span>
          </>
        )}
      </button>
      <div role="status" aria-live="polite" className="sr-only">
        {announced}
      </div>
    </>
  );
}
