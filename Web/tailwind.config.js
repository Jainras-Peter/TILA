/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Values live in src/styles/tokens.css.
      colors: {
        paper: 'var(--color-paper)',
        surface: 'var(--color-surface)',
        fill: 'var(--color-fill)',
        ink: 'var(--color-ink)',
        muted: 'var(--color-muted)',
        line: { DEFAULT: 'var(--color-line)', strong: 'var(--color-line-strong)' },
        field: 'var(--color-field)',
        accent: {
          DEFAULT: 'var(--color-accent)',
          soft: 'var(--color-accent-soft)',
          ring: 'var(--color-accent-ring)',
          light: 'var(--color-accent-light)',
        },
        danger: {
          DEFAULT: 'var(--color-danger)',
          soft: 'var(--color-danger-soft)',
          line: 'var(--color-danger-line)',
        },
        warning: 'var(--color-warning)',
        subject: {
          teal: 'var(--color-subject-teal)',
          violet: 'var(--color-subject-violet)',
          orange: 'var(--color-subject-orange)',
          pink: 'var(--color-subject-pink)',
          gold: 'var(--color-subject-gold)',
        },
      },
      borderColor: { DEFAULT: 'var(--color-line)' },
      borderRadius: { field: '6px', control: '8px', card: '10px', panel: '20px' },
      boxShadow: {
        float: '0 12px 32px rgb(23 24 28 / 0.12)',
        composer: '0 4px 18px rgb(23 24 28 / 0.06)',
        window: '0 16px 48px rgb(10 20 70 / 0.24)',
      },
      fontFamily: { sans: ['Geist', '"Segoe UI"', 'system-ui', 'sans-serif'] },
      fontSize: {
        display: ['clamp(2.625rem, 5.2vw, 4.5rem)', { lineHeight: '1.02', letterSpacing: '-0.045em' }],
        section: ['clamp(1.875rem, 3.2vw, 2.75rem)', { lineHeight: '1.12', letterSpacing: '-0.03em' }],
        figure: ['2.75rem', { lineHeight: '1', letterSpacing: '-0.015em' }],
        title: ['1.75rem', { lineHeight: '1.3', letterSpacing: '-0.015em' }],
        subtitle: ['1.25rem', { lineHeight: '1.3', letterSpacing: '-0.015em' }],
        heading: ['1.0625rem', { lineHeight: '1.3', letterSpacing: '-0.015em' }],
        lead: ['1.0625rem', { lineHeight: '1.6' }],
        body: ['0.9375rem', { lineHeight: '1.6' }],
        label: ['0.875rem', { lineHeight: '1.45' }],
        caption: ['0.8125rem', { lineHeight: '1.5' }],
      },
    },
  },
  plugins: [],
};
