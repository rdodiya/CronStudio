import React from 'react';

interface BenchLoaderProps {
  label?: string;
  compact?: boolean;
}

export function BenchLoader({ label = 'Computing schedule', compact = false }: BenchLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="bench-loader"
      className={`inline-flex items-center gap-3 border-[1.5px] border-border rounded-[4px] bg-card shadow-ll-card font-mono ${
        compact ? 'px-3 py-2 text-[11px]' : 'px-5 py-3.5 text-xs'
      }`}
    >
      <div className="flex items-end gap-1 h-4" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="bench-loader-bar w-1.5 h-full bg-primary border border-border block"
            style={{ '--step-i': i } as React.CSSProperties}
          />
        ))}
      </div>
      <span className="font-bold text-foreground whitespace-nowrap">{label}</span>
    </div>
  );
}

export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`bench-skeleton border border-border/30 ${className}`} />;
}
