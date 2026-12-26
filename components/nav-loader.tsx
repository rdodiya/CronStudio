'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { BenchLoader } from './bench-loader';

const NAV_EVENT = 'cs:nav-start';

export function triggerNavLoader(label = 'Loading page') {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(NAV_EVENT, { detail: { label } }));
  }
}

export function NavLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState('Loading page');
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear loader once navigation resolves
  useEffect(() => {
    setVisible(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [pathname, searchParams]);

  useEffect(() => {
    const show = (nextLabel: string) => {
      setLabel(nextLabel);
      setVisible(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      // Safety timeout prevents stuck overlay if navigation is aborted
      timeoutRef.current = setTimeout(() => {
        setVisible(false);
      }, 4000);
    };

    const handleCustom = (e: Event) => {
      const detail = (e as CustomEvent<{ label?: string }>).detail;
      show(detail?.label || 'Loading page');
    };

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;

        const normPath = (p: string) => p.replace(/\/+$/, '') || '/';
        const samePath = normPath(nextUrl.pathname) === normPath(window.location.pathname);
        const sameSearch = nextUrl.search === window.location.search;
        if (samePath && sameSearch) return;

        show(nextUrl.pathname.startsWith('/explain') ? 'Opening workbench' : 'Loading page');
      } catch {
        // Ignore malformed URLs
      }
    };

    window.addEventListener(NAV_EVENT, handleCustom);
    document.addEventListener('click', handleClick, true);

    return () => {
      window.removeEventListener(NAV_EVENT, handleCustom);
      document.removeEventListener('click', handleClick, true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      data-testid="nav-loader-overlay"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-background/65 backdrop-blur-[2px] bench-panel-enter"
    >
      <BenchLoader label={label} />
    </div>
  );
}
