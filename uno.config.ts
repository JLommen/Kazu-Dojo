import { defineConfig, presetIcons, presetWind3 } from 'unocss'

// Colours are the CSS variables in src/assets/main.css, which also handle dark mode
export default defineConfig({
  presets: [presetWind3(), presetIcons({ scale: 1.2, warn: true })],
  theme: {
    colors: {
      page: 'var(--page)',
      card: 'var(--card)',
      sunken: 'var(--sunken)',
      ink: { DEFAULT: 'var(--ink)', muted: 'var(--ink-muted)' },
      line: 'var(--line)',
      control: 'var(--control)',
      accent: {
        DEFAULT: 'var(--accent)',
        hover: 'var(--accent-hover)',
        tint: 'var(--accent-tint)',
      },
      'on-accent': 'var(--on-accent)',
      seal: 'var(--seal)',
    },
  },
  shortcuts: {
    btn: 'inline-flex items-center justify-center gap-2 min-h-12 px-3 sm:px-5 rounded-xl font-semibold transition-colors duration-150',
    'btn-primary': 'btn bg-accent text-on-accent hover:bg-accent-hover',
    'btn-secondary': 'btn bg-card text-ink border border-control hover:bg-accent-tint',
    'btn-quiet':
      'inline-flex items-center justify-center gap-2 min-h-11 min-w-11 px-2 rounded-xl text-ink-muted hover:bg-accent-tint hover:text-ink transition-colors duration-150',
    card: 'bg-card border border-line rounded-2xl',
  },
})
