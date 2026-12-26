import React from 'react';
import { BenchLoader, SkeletonBlock } from '@/components/bench-loader';

export default function ExplainLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <div className="w-full h-14 bg-card border-b-2 border-border" />
      <main className="max-w-[1600px] w-full mx-auto px-3 sm:px-4 lg:px-6 py-5 flex flex-col gap-6">
        <SkeletonBlock className="h-14 w-full border-2 border-border" />
        <div className="border-2 border-border bg-card p-6 shadow-[4px_4px_0px_var(--border)] flex flex-col gap-4">
          <SkeletonBlock className="h-9 w-2/3" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <SkeletonBlock key={i} className="h-16 w-full" />
            ))}
          </div>
        </div>
        <div className="flex justify-center py-6">
          <BenchLoader label="Loading workbench" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SkeletonBlock className="lg:col-span-6 h-80 border-2 border-border" />
          <SkeletonBlock className="lg:col-span-6 h-80 border-2 border-border" />
        </div>
      </main>
    </div>
  );
}
