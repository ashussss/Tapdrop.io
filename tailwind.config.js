/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { lime: { DEFAULT: '#C6FF00' }, ink: '#0A0A0C', surface: '#131316', line: '#26262c' }
    }
  }
};
