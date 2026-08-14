/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta dourado/creme, inspirada na referência visual do Studio Bella.
        brand: {
          50: '#fbf5e8',
          100: '#f6e9cc',
          200: '#edd6a0',
          300: '#e1be6e',
          400: '#d2a344',
          500: '#b8912e',
          600: '#8a661d',
          700: '#6e5117',
          800: '#543e12',
          900: '#3d2d0d'
        }
      }
    }
  },
  plugins: []
}
