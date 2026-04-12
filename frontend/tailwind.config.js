/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        brand: {
          50: '#f0f4ff',
          100: '#dce6ff',
          200: '#b9cdff',
          300: '#86a8ff',
          400: '#4d7aff',
          500: '#1a4dff',
          600: '#0030f5',
          700: '#0028d1',
          800: '#0022aa',
          900: '#001580',
        },
        surface: {
          base: '#0a0d14',
          raised: '#0f1420',
          overlay: '#151b2e',
          border: '#1e2640',
        },
        accent: {
          cyan: '#00e5ff',
          green: '#00ff88',
          amber: '#ffb800',
          red: '#ff3d57',
          purple: '#a855f7',
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.4s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          from: { boxShadow: '0 0 10px rgba(26,77,255,0.3)' },
          to: { boxShadow: '0 0 30px rgba(26,77,255,0.7)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
