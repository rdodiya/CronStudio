import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--card-foreground)',
        },
        popover: {
          DEFAULT: 'var(--popover)',
          foreground: 'var(--popover-foreground)',
        },
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--primary-foreground)',
          ink: 'var(--primary-ink)',
        },
        secondary: {
          DEFAULT: 'var(--secondary)',
          foreground: 'var(--secondary-foreground)',
          ink: 'var(--secondary-ink)',
        },
        tertiary: {
          DEFAULT: 'var(--tertiary)',
          foreground: 'var(--tertiary-foreground)',
          ink: 'var(--tertiary-ink)',
        },
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--destructive)',
          foreground: 'var(--destructive-foreground)',
        },
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
        paper: 'var(--paper)',
        'paper-dark': 'var(--paper-dark)',
        'terminal-black': 'var(--terminal-black)',
        'signal-green': 'var(--signal-green)',
        /* Looseleaf palette aliases */
        desk: 'var(--ll-desk)',
        'desk-deep': 'var(--ll-desk-deep)',
        slip: 'var(--ll-slip)',
        'index-card': 'var(--ll-card)',
        graph: 'var(--ll-graph)',
        'ink-you': 'var(--ll-ink-you)',
        marker: 'var(--ll-marker)',
        hi: 'var(--ll-hi)',
        'rule-blue': 'var(--ll-rule-blue)',
        'rule-red': 'var(--ll-rule-red)',
        'sticky-yellow': 'var(--ll-sticky-yellow)',
        'sticky-green': 'var(--ll-sticky-green)',
        'sticky-blue': 'var(--ll-sticky-blue)',
        'sticky-orange': 'var(--ll-sticky-orange)',
      },
      fontFamily: {
        sans: ['"Kevin Sans"', 'var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        none: '0px',
        DEFAULT: 'var(--radius)',
        sm: '2px',
        md: '4px',
        lg: '6px',
        xl: '8px',
        full: '9999px',
      },
      boxShadow: {
        'brutal-sm': 'var(--ll-shadow-slip)',
        'brutal': 'var(--ll-shadow-card)',
        'brutal-lg': 'var(--ll-shadow-paper)',
        'brutal-black': 'var(--ll-shadow-slip)',
        'brutal-black-lg': 'var(--ll-shadow-paper)',
        'll-slip': 'var(--ll-shadow-slip)',
        'll-card': 'var(--ll-shadow-card)',
        'll-paper': 'var(--ll-shadow-paper)',
        'll-sticky': 'var(--ll-shadow-sticky)',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
