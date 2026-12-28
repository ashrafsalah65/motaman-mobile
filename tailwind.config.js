/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        cairo: ['Cairo', 'Inter', 'system-ui', 'sans-serif'],
        inter: ['Inter', 'Cairo', 'system-ui', 'sans-serif']
      },
      colors: {
        motaman: {
          50: '#F0F7FF',
          100: '#E0EFFF',
          200: '#B8DBFF',
          300: '#7AC0FF',
          400: '#38A0FF',
          500: '#0C82EE',
          600: '#0265C8',
          700: '#034E9E',
          800: '#053F7E',
          900: '#072E5C',
          950: '#041D3B'
        }
      },
      keyframes: {
        'pulse-slow': {
          '0%, 100%': { opacity: '0.88', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.045)' }
        },
        'pulse-layer': {
          '0%, 100%': { opacity: '0.28', transform: 'scale(1.02)' },
          '50%': { opacity: '0.58', transform: 'scale(1.08)' }
        },
        'float-soft': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' }
        },
        'shimmer-slide': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(200%)' }
        },
        'ring-expand': {
          '0%': { transform: 'scale(0.85)', opacity: '0.75' },
          '100%': { transform: 'scale(1.55)', opacity: '0' }
        }
      },
      animation: {
        'pulse-slow': 'pulse-slow 4.2s ease-in-out infinite',
        'pulse-layer': 'pulse-layer 3.4s ease-in-out infinite',
        'float-soft': 'float-soft 3.6s ease-in-out infinite',
        'shimmer-slide': 'shimmer-slide 2.2s linear infinite',
        'ring-expand': 'ring-expand 2.6s ease-out infinite'
      }
    }
  },
  plugins: []
};
