import { defineConfig, presetIcons, presetWind3 } from 'unocss'

// Colours come from the CSS variables in src/assets/main.css, which also handle dark mode
export default defineConfig({
  presets: [presetWind3(), presetIcons({ scale: 1.2, warn: true })],
  theme: {
    colors: {
      content: {
        DEFAULT: 'var(--text-primary)',
        secondary: 'var(--text-secondary)',
        muted: 'var(--text-muted)',
      },
      surface: {
        DEFAULT: 'var(--bg-primary)',
        secondary: 'var(--bg-secondary)',
        tertiary: 'var(--bg-tertiary)',
        overlay: 'var(--bg-overlay)',
      },
      line: {
        DEFAULT: 'var(--border-light)',
        strong: 'var(--border-medium)',
      },
      accent: {
        DEFAULT: 'var(--accent)',
        strong: 'var(--accent-strong)',
        alt: 'var(--accent-alt)',
        faint: 'var(--accent-faint)',
        soft: 'var(--accent-soft)',
        line: 'var(--accent-line)',
      },
    },
  },
  shortcuts: {
    btn: 'inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 active:scale-98',
    'btn-primary':
      'btn text-white bg-gradient-to-br from-accent to-accent-alt shadow-sm hover:from-accent-strong hover:shadow-md',
    'btn-secondary':
      'btn text-accent bg-accent-soft border border-accent-line shadow-sm hover:border-accent hover:shadow-md',
    'btn-ghost': 'btn text-content-secondary hover:bg-surface-tertiary hover:text-content',
    card: 'bg-surface border border-line rounded-xl md:rounded-2xl shadow-md p-4 md:p-6',
    page: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
  },
})
