/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#090503',
          900: '#100a06',
          850: '#160e08',
          800: '#1d130b',
          700: '#2a1c11',
        },
        saffron: {
          50: '#fff9f0',
          100: '#fff0d6',
          200: '#ffdba3',
          300: '#ffbf5c',
          400: '#ff9f1c',
          500: '#f07c00',
          600: '#c25e00',
          700: '#9b4600',
          800: '#7a3500',
          900: '#5e2800',
        },
        sacred: {
          50: '#fef7ee',
          100: '#fdecd3',
          200: '#fbd5a3',
          300: '#f8b567',
          400: '#f5913e',
          500: '#f0700b',
          600: '#ca540a',
          700: '#a43d0e',
          800: '#853212',
          900: '#6b2712',
        },
        vermilion: { DEFAULT: '#c0392b', dark: '#922b21', light: '#e74c3c' },
        marigold: { DEFAULT: '#f39c12', dark: '#d68910', light: '#f8c471' },
        tulsi: { DEFAULT: '#27ae60', dark: '#1e8449', light: '#58d68d' },
        incense: { DEFAULT: '#8e44ad', dark: '#6c3483', light: '#b07dd4' },
        cream: { DEFAULT: '#fef9f0', dark: '#f9ead3' },
        gold: { DEFAULT: '#d4a017', light: '#f5cf6b', soft: '#e8c472', dark: '#a67c10' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Cormorant Garamond"', '"Cinzel"', 'Georgia', 'serif'],
        cinzel: ['"Cinzel"', 'Georgia', 'serif'],
        devanagari: ['"Noto Serif Bengali"', '"Noto Serif Devanagari"', '"Noto Sans Devanagari"', 'serif'],
        serif: ['"Noto Serif Devanagari"', '"Noto Serif Bengali"', 'Georgia', 'serif'],
      },
      animation: {
        'glow': 'glow 2.5s ease-in-out infinite alternate',
        'float': 'float 4s ease-in-out infinite',
        'shimmer': 'shimmer 2.2s linear infinite',
        'fade-in': 'fade-in 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-up': 'slide-up 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'spin-slow': 'spin 60s linear infinite',
        'pulse-soft': 'pulse-soft 3s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 8px rgba(245,158,11,0.28)' },
          '100%': { boxShadow: '0 0 22px rgba(245,158,11,0.58), 0 0 42px rgba(234,88,12,0.22)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%,100%': { opacity: '0.65' },
          '50%': { opacity: '1' },
        },
      },
      backgroundImage: {
        'gradient-saffron': 'linear-gradient(135deg, #ea580c 0%, #f59e0b 65%, #fbbf24 100%)',
        'gradient-gold': 'linear-gradient(135deg, #f5cf6b 0%, #d4a017 50%, #f07c00 100%)',
        'gradient-sacred': 'radial-gradient(ellipse at top, #281305 0%, #120904 45%, #080402 100%)',
        'gradient-lotus': 'linear-gradient(135deg, #c0392b, #8e44ad)',
      },
      boxShadow: {
        'saffron': '0 4px 22px rgba(240,112,11,0.32)',
        'gold': '0 0 0 1px rgba(245,185,66,0.22), 0 8px 32px rgba(212,160,23,0.12)',
        'sacred': '0 16px 48px rgba(0,0,0,0.65)',
        'card': '0 4px 24px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,235,200,0.05)',
        'card-hover': '0 14px 36px rgba(0,0,0,0.48), 0 0 0 1px rgba(245,185,66,0.28), inset 0 1px 0 rgba(255,235,200,0.09)',
      },
    },
  },
  plugins: [],
}