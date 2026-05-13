/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        jarvis: {
          primary: '#00d4ff',
          accent: '#ff6b35',
          bg: '#050a0f',
          surface: '#0a1628',
          surface2: '#0f1f3d',
          success: '#00ff88',
          warning: '#ffb800',
          danger: '#ff3860',
          muted: '#4a6080',
          border: 'rgba(0,212,255,0.15)',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', '"Cascadia Code"', 'monospace'],
        sans: ['"Inter"', 'sans-serif'],
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 10px rgba(0,212,255,0.5)' },
          '50%': { opacity: '0.7', boxShadow: '0 0 25px rgba(0,212,255,0.9)' },
        },
        'scan-line': {
          '0%': { top: '-2px' },
          '100%': { top: '100%' },
        },
        flicker: {
          '0%, 98%, 100%': { opacity: '1' },
          '99%': { opacity: '0.7' },
        },
        hologram: {
          '0%': { transform: 'translateY(0px)', opacity: '1' },
          '50%': { transform: 'translateY(-3px)', opacity: '0.9' },
          '100%': { transform: 'translateY(0px)', opacity: '1' },
        },
        'border-spin': {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        'slide-in-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'data-flow': {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '0 100px' },
        },
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'scan-line': 'scan-line 3s linear infinite',
        flicker: 'flicker 8s ease-in-out infinite',
        hologram: 'hologram 4s ease-in-out infinite',
        'slide-in-up': 'slide-in-up 0.3s ease-out',
        'data-flow': 'data-flow 2s linear infinite',
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glow-sm': '0 0 10px rgba(0,212,255,0.3)',
        'glow-md': '0 0 20px rgba(0,212,255,0.4)',
        'glow-lg': '0 0 40px rgba(0,212,255,0.5)',
        'glow-orange': '0 0 20px rgba(255,107,53,0.4)',
        'glow-green': '0 0 20px rgba(0,255,136,0.4)',
        'glow-red': '0 0 20px rgba(255,56,96,0.4)',
      },
    },
  },
  plugins: [],
}
