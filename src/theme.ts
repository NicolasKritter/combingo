// Add a name here after creating its [data-theme="name"] block in theme.css.
// The first entry is the default (the :root tokens).
const THEMES = ['ink', 'cream'] as const
const STORAGE_KEY = 'combingo-theme'

function apply(theme: string) {
  document.documentElement.dataset.theme = theme
  localStorage.setItem(STORAGE_KEY, theme)
}

export function initTheme(button: HTMLElement) {
  const saved = localStorage.getItem(STORAGE_KEY)
  apply(THEMES.find(t => t === saved) ?? THEMES[0])
  button.addEventListener('click', () => {
    const current = THEMES.indexOf(document.documentElement.dataset.theme as typeof THEMES[number])
    apply(THEMES[(current + 1) % THEMES.length])
  })
}
