/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4fa',
          100: '#dce5f2',
          600: '#1e4268',
          700: '#173859',
          800: '#102D4A',
          900: '#0b2036',
          950: '#071525',
        },
        teal: {
          400: '#52ccc5',
          500: '#36B7B0',
          600: '#2a9690',
        },
        gold: {
          100: '#fdf7e7',
          200: '#f9ebc5',
          300: '#f2d692',
          400: '#E6BC68',
          500: '#E6BC68',
          600: '#c79c44',
          700: '#9e782b',
        },
        orange: {
          400: '#f8b45f',
          500: '#F5A13B',
          600: '#dc851e',
        },
        pink: {
          500: '#C44C83',
          600: '#a8396c',
        },
        sapphire: {
          500: '#36B7B0',
          600: '#102D4A',
          700: '#102D4A',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 20px 50px -15px rgba(9, 22, 42, 0.16)',
        gold: '0 10px 30px -10px rgba(212, 175, 55, 0.35)',
      },
    },
  },
  plugins: [],
};
