/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        board: {
          light: '#f0d9b5',
          dark:  '#b58863',
        },
        brand: {
          DEFAULT: '#e94560',
          dark:    '#c73652',
        },
      },
    },
  },
  plugins: [],
}
