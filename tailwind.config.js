/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50:  '#e8eef7',
          100: '#c5d3e8',
          200: '#9fb5d7',
          300: '#7896c6',
          400: '#5a7db9',
          500: '#3c64ac',
          600: '#2d509a',
          700: '#1e3d6b',
          800: '#112240',
          900: '#0a1628',
        },
        gold: '#f5c842',
      },
    },
  },
  plugins: [],
}
