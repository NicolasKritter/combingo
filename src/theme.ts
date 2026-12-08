// Themes are auto-registered: every src/themes/theme.<name>.css is picked up
// (its CSS is bundled, its name comes from the file name). No list to maintain.
const files = import.meta.glob('./themes/theme.*.css', { eager: true })

const DEFAULT_THEME = 'default' // theme.css, no overrides
const STORAGE_KEY = 'combingo-theme'

export const THEMES = [
  DEFAULT_THEME,
  ...Object.keys(files)
    .map(path => /theme\.(.+)\.css$/.exec(path)![1])
    .sort()
]

function apply(theme: string) {
  document.documentElement.dataset.theme = theme
  localStorage.setItem(STORAGE_KEY, theme)
}

export function initTheme(select: HTMLSelectElement) {
  select.replaceChildren(...THEMES.map((name) => {
    const option = document.createElement('option')
    option.value = name
    option.textContent = name
    return option
  }))
  const saved = localStorage.getItem(STORAGE_KEY)
  const initial = THEMES.find(t => t === saved) ?? DEFAULT_THEME
  select.value = initial
  apply(initial)
  select.addEventListener('change', () => apply(select.value))
}
