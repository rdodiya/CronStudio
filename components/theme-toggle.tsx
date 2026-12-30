'use client';

import React, { useEffect, useState } from 'react';
import { Sun, Moon, Laptop } from 'lucide-react';
import { Button } from './ui/button';

type Theme = 'light' | 'dark' | 'system';

function readStoredTheme(): Theme {
  try {
    const saved = window.localStorage.getItem('cs.theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // Restricted storage context
  }
  return 'system';
}

function writeStoredTheme(theme: Theme): void {
  try {
    window.localStorage.setItem('cs.theme', theme);
  } catch {
    // Restricted storage context
  }
}

function applyTheme(t: Theme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (t === 'dark') {
    root.classList.add('dark');
  } else if (t === 'light') {
    root.classList.remove('dark');
  } else {
    let prefersDark = false;
    try {
      prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      prefersDark = false;
    }
    root.classList.toggle('dark', prefersDark);
  }
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('system');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = readStoredTheme();
    setTheme(saved);
    applyTheme(saved);
  }, []);

  const cycleTheme = () => {
    const next: Theme =
      theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setTheme(next);
    writeStoredTheme(next);
    applyTheme(next);
  };

  return (
    <Button
      variant="outline"
      size="icon"
      data-testid="theme-toggle"
      onClick={cycleTheme}
      aria-label={`Current theme: ${theme}. Click to switch theme.`}
      title={`Theme: ${theme}`}
      className="h-8 w-8 bg-card border-2 border-border shadow-[2px_2px_0px_var(--border)]"
    >
      {mounted ? (
        <>
          {theme === 'light' && <Sun className="w-4 h-4 text-secondary-ink" strokeWidth={1.75} />}
          {theme === 'dark' && <Moon className="w-4 h-4 text-tertiary-ink" strokeWidth={1.75} />}
          {theme === 'system' && <Laptop className="w-4 h-4 text-muted-foreground" strokeWidth={1.75} />}
        </>
      ) : (
        <Laptop className="w-4 h-4 text-muted-foreground" strokeWidth={1.75} />
      )}
    </Button>
  );
}
