/**
 * Every colour comes from CSS variables set per mock (scripts/lib/theme.mjs),
 * so one stylesheet serves every prospect and recolouring a mock only changes
 * that mock's HTML.
 */
const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
const scale = (v) => Object.fromEntries(steps.map((s) => [s, `rgb(var(--${v}-${s}) / <alpha-value>)`]))

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: scale('p'),
        accent: { ...scale('a'), DEFAULT: 'rgb(var(--accent) / <alpha-value>)' },
        brand: 'rgb(var(--brand) / <alpha-value>)',
        ink: { DEFAULT: 'rgb(var(--ink) / <alpha-value>)', deep: 'rgb(var(--ink-deep) / <alpha-value>)' },
        'on-accent': 'rgb(var(--on-accent) / <alpha-value>)',
        'accent-on-dark': 'rgb(var(--accent-on-dark) / <alpha-value>)',
        'accent-on-light': 'rgb(var(--accent-on-light) / <alpha-value>)',
        'primary-on-light': 'rgb(var(--primary-on-light) / <alpha-value>)',
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Impact', 'Haettenschweiler', '"Arial Narrow Bold"', 'sans-serif'],
        body: ['"Inter Variable"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      maxWidth: { site: '76rem' },
    },
  },
  plugins: [],
}
