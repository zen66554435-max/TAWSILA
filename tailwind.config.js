/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: { fontFamily: { sans: ['Cairo', 'sans-serif'] }, colors: { tawsila: { blue: '#0878E8', sky: '#38BDF8', navy: '#081426' } } } },
  plugins: []
}