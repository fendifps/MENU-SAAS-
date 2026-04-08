// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#E63946',
          blue: '#1D3557',
          yellow: '#FFBE0B',
          white: '#FFFFFF',
        },
        dark: {
          950: '#07070F',
          900: '#0D0D1A',
          800: '#13132A',
          700: '#1C1C35',
          600: '#252548',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      animation: {
        'slide-in':    'slideIn 0.3s ease-out',
        'fade-in':     'fadeIn 0.2s ease-out',
        'bounce-in':   'bounceIn 0.4s cubic-bezier(0.68,-0.55,0.27,1.55)',
        'pulse-red':   'pulseRed 2s infinite',
        'card-enter':  'cardEnter 0.55s cubic-bezier(0.22,1,0.36,1) both',
        'float':       'float 3.5s ease-in-out infinite',
        'glow-red':    'glowRed 2.5s ease-in-out infinite',
        'shimmer':     'shimmer 2.2s linear infinite',
        'shine':       'shine 2.8s linear infinite',
        'slide-up':    'slideUp 0.4s cubic-bezier(0.22,1,0.36,1) both',
        'pop':         'pop 0.3s cubic-bezier(0.68,-0.55,0.27,1.55) both',
        'bar-fill':    'barFill 0.6s ease-out both',
      },
      keyframes: {
        slideIn: {
          '0%':   { transform: 'translateY(20px)', opacity: 0 },
          '100%': { transform: 'translateY(0)',     opacity: 1 },
        },
        fadeIn: {
          '0%':   { opacity: 0 },
          '100%': { opacity: 1 },
        },
        bounceIn: {
          '0%':   { transform: 'scale(0.8)', opacity: 0 },
          '100%': { transform: 'scale(1)',   opacity: 1 },
        },
        pulseRed: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(230,57,70,0.4)' },
          '50%':      { boxShadow: '0 0 0 8px rgba(230,57,70,0)' },
        },
        cardEnter: {
          '0%':   { opacity: 0, transform: 'translateY(40px) scale(0.94)' },
          '100%': { opacity: 1, transform: 'translateY(0)    scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        glowRed: {
          '0%, 100%': { boxShadow: '0 0 24px rgba(230,57,70,0.35)' },
          '50%':      { boxShadow: '0 0 48px rgba(230,57,70,0.75)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition:  '200% center' },
        },
        slideUp: {
          '0%':   { opacity: 0, transform: 'translateY(20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        pop: {
          '0%':   { transform: 'scale(0)',   opacity: 0 },
          '80%':  { transform: 'scale(1.2)', opacity: 1 },
          '100%': { transform: 'scale(1)',   opacity: 1 },
        },
        barFill: {
          '0%':   { width: '0%' },
          '100%': { width: 'var(--bar-w)' },
        },
        shine: {
          '0%':   { transform: 'translateX(-160%) skewX(-20deg)' },
          '60%':  { transform: 'translateX(-160%) skewX(-20deg)' },
          '100%': { transform: 'translateX(260%) skewX(-20deg)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':  'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}
