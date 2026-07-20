/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Configurable accent (config.lua accentColor). Defaults to white.
        // --accent-rgb is the raw accent, used for fills (progress bars,
        // checkboxes, rings, buttons). --accent-text-rgb is the accent as
        // text: identical to the configured color unless it's so dark it
        // would be illegible, in which case its lightness is lifted. The
        // whole text ladder derives from it.
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        // Mantine dark scale (matches the nexdev_watermark admin panel):
        // dark.8 #141517 headers/tracks · dark.7 #1a1b1e panel bodies ·
        // dark.6 #25262b surfaces/inputs · dark.5 #2c2e33 dividers/hover ·
        // dark.4 #373a40 control borders
        ox: {
          bg: '#141517',
          surface: '#1a1b1e',
          card: '#25262b',
          elevated: '#2c2e33',
          hover: '#2c2e33',
          active: '#373a40',
          border: '#2c2e33',
          'border-light': '#373a40',
          dim: 'rgb(var(--accent-text-rgb) / 0.55)',
          muted: 'rgb(var(--accent-text-rgb) / 0.66)',
          subtle: 'rgb(var(--accent-text-rgb) / 0.78)',
          text: 'rgb(var(--accent-text-rgb) / 0.85)',
          bright: 'rgb(var(--accent-text-rgb) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        ox: '8px',
        'ox-lg': '12px',
        'ox-sm': '6px',
      },
      animation: {
        'progress-fill': 'progress-fill linear forwards',
        'fade-in': 'fade-in 0.2s ease-out',
        'fade-out': 'fade-out 0.15s ease-in',
        'slide-up': 'slide-up 0.2s ease-out',
        'slide-down': 'slide-down 0.2s ease-out',
        'scale-in': 'scale-in 0.15s ease-out',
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
      },
    },
  },
  plugins: [],
};
