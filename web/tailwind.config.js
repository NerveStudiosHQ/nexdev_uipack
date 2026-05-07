/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ox: {
          // Legacy tokens kept for compatibility — repointed to translucent values.
          bg: 'rgba(10, 12, 20, 0.55)',
          surface: 'rgba(15, 18, 28, 0.55)',
          card: 'rgba(22, 26, 38, 0.55)',
          elevated: 'rgba(30, 34, 48, 0.55)',
          hover: 'rgba(255,255,255,0.08)',
          active: 'rgba(255,255,255,0.14)',
          border: 'rgba(255,255,255,0.14)',
          'border-light': 'rgba(255,255,255,0.22)',
          dim: '#5b6478',
          muted: '#8a92a6',
          subtle: '#b6bccc',
          text: '#e2e5ee',
          bright: '#ffffff',
        },
        // Liquid glass accent palette — soft Apple-style blue-violet.
        glass: {
          tint: 'rgba(15, 18, 28, 0.55)',
          tintHi: 'rgba(28, 33, 48, 0.62)',
          edge: 'rgba(255, 255, 255, 0.14)',
          edgeHi: 'rgba(255, 255, 255, 0.22)',
          inner: 'rgba(255, 255, 255, 0.20)',
          accent: '#8da4ff',
          accentSoft: 'rgba(141, 164, 255, 0.32)',
          accentGlow: 'rgba(141, 164, 255, 0.55)',
          violet: '#b69bff',
          aqua: '#7fd5ff',
          rose: '#ff9bd1',
        },
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Geist', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Roboto Mono"', 'monospace'],
      },
      borderRadius: {
        ox: '12px',
        'ox-lg': '18px',
        'ox-sm': '8px',
      },
      boxShadow: {
        glass:
          '0 10px 40px -8px rgba(0, 0, 0, 0.55), 0 4px 14px -4px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(0, 0, 0, 0.18)',
        'glass-sm':
          '0 4px 18px -4px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 -1px 0 rgba(0, 0, 0, 0.15)',
        'glass-glow':
          '0 12px 50px -10px rgba(141, 164, 255, 0.45), 0 4px 18px -4px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.26), inset 0 -1px 0 rgba(0, 0, 0, 0.18)',
      },
      animation: {
        'progress-fill': 'progress-fill linear forwards',
        'fade-in': 'fade-in 0.2s ease-out',
        'fade-out': 'fade-out 0.15s ease-in',
        'slide-up': 'slide-up 0.2s ease-out',
        'slide-down': 'slide-down 0.2s ease-out',
        'scale-in': 'scale-in 0.15s ease-out',
        'glass-shimmer': 'glass-shimmer 8s linear infinite',
      },
      keyframes: {
        'progress-fill': {
          from: { width: '0%' },
          to: { width: '100%' },
        },
        'fade-in': {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        'fade-out': {
          from: { opacity: 1 },
          to: { opacity: 0 },
        },
        'slide-up': {
          from: { opacity: 0, transform: 'translateY(4px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        'slide-down': {
          from: { opacity: 0, transform: 'translateY(-4px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: 0, transform: 'scale(0.97)' },
          to: { opacity: 1, transform: 'scale(1)' },
        },
        'glass-shimmer': {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
      },
    },
  },
  plugins: [],
};
