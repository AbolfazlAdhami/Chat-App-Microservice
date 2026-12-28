import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: '1rem', screens: { '2xl': '1400px' } },
    extend: {
      colors: {
        paper: '#f7f6f2', ink: '#252822', muted: '#96988e', line: '#e9e8e1',
        moss: { 50: '#f4f6f1', 100: '#e8eee3', 500: '#71876a', 600: '#637b5d', 700: '#536a4d' },
      },
      fontFamily: { sans: ['var(--font-dm-sans)'], serif: ['var(--font-playfair)'], mono: ['var(--font-dm-mono)'] },
      boxShadow: { paper: '0 20px 70px rgba(53,55,43,.08)', lift: '0 8px 30px rgba(39,41,30,.08)' },
      keyframes: {
        'rise-in': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: { 'rise-in': 'rise-in .28s ease-out both' },
    },
  },
  plugins: [],
};

export default config;