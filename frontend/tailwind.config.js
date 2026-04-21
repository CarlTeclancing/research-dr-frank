/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { sky: '#4194cb', green: '#2b9348' },
        dark: { 900: '#020817', 800: '#040f24', 700: '#071a38', 600: '#0a2540' },
      },
      fontFamily: {
        display: ['"Orbitron"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
