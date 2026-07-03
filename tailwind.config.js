/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Премиум-палитра бренда «Шародувы» / brand palette
        brand: {
          bg: '#0b0a12',
          surface: '#14121d',
          card: '#1b1826',
          border: '#2a2536',
          muted: '#8b859c',
          text: '#f4f1fb',
          primary: '#c77dff',
          'primary-dark': '#9d4edd',
          accent: '#ff8fb1',
          gold: '#f4c15a',
          mint: '#6ee7c7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Clash Display"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(199, 125, 255, 0.45)',
        'glow-sm': '0 0 20px -6px rgba(199, 125, 255, 0.5)',
        card: '0 8px 30px -12px rgba(0, 0, 0, 0.6)',
      },
      backgroundImage: {
        'brand-radial':
          'radial-gradient(1200px 800px at 20% -10%, rgba(157,78,221,0.25), transparent), radial-gradient(1000px 700px at 100% 0%, rgba(255,143,177,0.18), transparent)',
        'brand-gradient': 'linear-gradient(135deg, #c77dff 0%, #ff8fb1 100%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        float: 'float 4s ease-in-out infinite',
        'fade-in': 'fade-in 0.4s ease-out both',
      },
    },
  },
  plugins: [],
}
