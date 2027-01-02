'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUp, ArrowDown } from 'lucide-react';

export function ScrollChrome() {
  const pathname = usePathname();
  const [showUp, setShowUp] = useState(false);
  const [showDown, setShowDown] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const supportsNativeScroll =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: scroll()) and (animation-range: entry)');
    const supportsNativeView =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );

      setShowUp(scrollY > 240);
      setShowDown(maxScroll > 360 && scrollY < maxScroll - 220);

      if (!supportsNativeScroll && !prefersReduced) {
        const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
        document.documentElement.style.setProperty('--scroll-progress', String(progress));
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // IntersectionObserver fallback for bidirectional scroll reveals on older browsers
    let observer: IntersectionObserver | null = null;
    if (!supportsNativeView && !prefersReduced && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement;
            const ratio = entry.intersectionRatio;
            const yOffset = (1 - Math.min(1, ratio * 2.2)) * (entry.boundingClientRect.top < 0 ? -10 : 14);
            el.style.opacity = String(0.65 + Math.min(1, ratio * 2.5) * 0.35);
            el.style.transform = `translateY(${yOffset.toFixed(1)}px)`;
          }
        },
        { threshold: [0, 0.15, 0.35, 0.6, 0.85, 1] }
      );

      document.querySelectorAll('.bench-scroll-reveal').forEach((el) => {
        observer?.observe(el);
      });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      observer?.disconnect();
    };
  }, [pathname]);

  const scrollToPos = (top: number) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      {/* Top 3px scroll-progress rail */}
      <div
        aria-hidden="true"
        className="bench-scroll-rail fixed top-0 left-0 right-0 h-[3px] bg-primary z-[60] pointer-events-none"
      />

      {/* Scroll up / down dock */}
      <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => scrollToPos(0)}
          aria-label="Scroll to top"
          title="Scroll to top"
          className={`bench-scroll-btn bench-btn h-9 w-9 bg-card hover:bg-primary hover:text-primary-foreground border-[1.5px] border-border rounded-[4px] shadow-ll-slip flex items-center justify-center ${
            showUp
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-2 pointer-events-none'
          }`}
        >
          <ArrowUp className="w-4 h-4" strokeWidth={2.25} />
        </button>

        <button
          type="button"
          onClick={() => scrollToPos(document.documentElement.scrollHeight)}
          aria-label="Scroll to bottom"
          title="Scroll to bottom"
          className={`bench-scroll-btn bench-btn h-9 w-9 bg-card hover:bg-primary hover:text-primary-foreground border-[1.5px] border-border rounded-[4px] shadow-ll-slip flex items-center justify-center ${
            showDown
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 -translate-y-2 pointer-events-none'
          }`}
        >
          <ArrowDown className="w-4 h-4" strokeWidth={2.25} />
        </button>
      </div>
    </>
  );
}
