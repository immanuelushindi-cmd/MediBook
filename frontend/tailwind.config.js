/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Instrument Serif', 'Georgia', 'serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        teal: {
          50: '#E8F4F8',
          100: '#C8E8F2',
          500: '#0A7EA4',
          600: '#086E8E',
          700: '#065A75',
        },
        sky: '#E8F4F8',
        charcoal: '#1C2B3A',
      },
    },
  },
  plugins: [],
}
