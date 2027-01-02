import React from 'react';
import { BenchLoader, SkeletonBlock } from '@/components/bench-loader';

export default function RootLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <div className="w-full h-14 bg-card border-b-[1.5px] border-border/70" />
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
        <div className="border-[1.5px] border-border rounded-[4px] bg-card p-6 lg:p-10 shadow-ll-paper grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <SkeletonBlock className="h-12 w-4/5" />
            <SkeletonBlock className="h-12 w-3/5" />
            <SkeletonBlock className="h-20 w-full" />
            <div className="flex gap-3 pt-4">
              <SkeletonBlock className="h-11 w-44" />
              <SkeletonBlock className="h-11 w-36" />
            </div>
          </div>
          <div className="lg:col-span-5 flex flex-col gap-3 bg-paper p-5 border-[1.5px] border-border rounded-[4px]">
            <SkeletonBlock className="h-14 w-full" />
            <SkeletonBlock className="h-20 w-full" />
            <div className="grid grid-cols-5 gap-1.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <SkeletonBlock key={i} className="h-14 w-full" />
              ))}
            </div>
            <SkeletonBlock className="h-16 w-full" />
          </div>
        </div>
        <div className="flex justify-center pt-4">
          <BenchLoader label="Loading Cron Studio" />
        </div>
      </main>
    </div>
  );
}
