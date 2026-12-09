/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#050506',
        graphite: { 900: '#0a0b0d', 800: '#111316', 700: '#1a1d21', 600: '#262a30', 500: '#3a3f47' },
        bone: '#ecebe5',
        electric: { DEFAULT: '#19f0d2', dim: '#0fb8a1' },
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Inter Tight"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
