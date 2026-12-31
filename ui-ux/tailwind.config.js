/** @type {import('tailwindcss').Config} */
/* Copy into: frontend/tailwind.config.js */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        royal: {
          50: '#f2f5fe',
          100: '#e3ebfd',
          200: '#c7d6fa',
          300: '#9cb8f6',
          400: '#6a92ef',
          500: '#3b6de8',
          600: '#2552c7',
          700: '#1b3f9e',
          800: '#132e78',
          850: '#0e2460',
          900: '#0a1c4e',
          950: '#061235',
        },
        accent: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
        },
      },
      animation: {
        'ken-burns': 'kenBurns 7s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'slide-in-right': 'slideInRight 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'pulse-orange': 'pulseOrange 2.2s ease-in-out infinite',
      },
      keyframes: {
        kenBurns: {
          '0%': { transform: 'scale(1.0) translate3d(0, 0, 0)' },
          '100%': { transform: 'scale(1.09) translate3d(-1.2%, -0.8%, 0)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(28px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseOrange: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(249, 115, 22, 0.55)' },
          '50%': { boxShadow: '0 0 0 8px rgba(249, 115, 22, 0)' },
        },
      },
    },
  },
  plugins: [],
};
