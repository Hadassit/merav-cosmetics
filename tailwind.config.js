/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#b5507a',
          light: '#d4789a',
          dark: '#8c3a5c',
          50: '#fdf2f6',
          100: '#fce7ee',
        },
      },
      fontFamily: {
        sans: ['Heebo', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
