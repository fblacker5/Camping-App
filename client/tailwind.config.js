/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0f7f0',
          100: '#dceedd',
          200: '#b9debb',
          300: '#8ec791',
          400: '#5faa64',
          500: '#3d8f43',
          600: '#2d7233',
          700: '#255a2a',
          800: '#1f4823',
          900: '#193c1d',
          950: '#0c2110',
        },
        earth: {
          50: '#faf6f0',
          100: '#f2e9da',
          200: '#e5d0b3',
          300: '#d4b283',
          400: '#c2905a',
          500: '#b3773d',
          600: '#9a6032',
          700: '#7e4b2b',
          800: '#673d27',
          900: '#573323',
          950: '#301a11',
        },
        sky: {
          camp: '#4a90b8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
