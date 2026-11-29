/**
 * Same Tailwind setup as the live Taylor's Collision site (its active
 * tailwind.config.js), except `primary` reads the per-mock theme variables
 * (--p-50…950) instead of fixed sky-blue hexes. Theme "sky-navy" = identical.
 */
const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
const scale = (v) => Object.fromEntries(steps.map((s) => [s, `rgb(var(--${v}-${s}) / <alpha-value>)`]))

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { primary: scale('p') },
      animation: { blob: 'blob 7s infinite' },
      keyframes: {
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
