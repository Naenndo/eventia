/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        organic: {
          bg: '#FDFBF7',
          card: '#F9F7F2',
          header: '#E2E4D5',
          border: '#E5E1D8',
          text: '#2C2C2C',
          muted: '#5C5B57',
          olive: '#556B2F',
          oliveHover: '#435524',
          oliveSoft: '#EEF1E6',
          rescheduled: '#B47B2B',
          rescheduledSoft: '#FBF4E8',
          cancelled: '#9E3B33',
          cancelledSoft: '#F9ECEB',
          settled: '#2F5D50',
          settledSoft: '#EBF3F0'
        }
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        organic: '0 2px 12px -2px rgba(44, 44, 44, 0.04), 0 1px 3px 0 rgba(44, 44, 44, 0.03)',
        elevated: '0 18px 40px -12px rgba(44, 44, 44, 0.14)'
      }
    },
  },
  plugins: [],
};
