export const THEME_STORAGE_KEY = 'theme'

// O `--background` de cada tema, para a barra do navegador e do app instalado.
export const THEME_COLORS = { light: '#ffffff', dark: '#111827' }

// Roda antes da primeira pintura, para a página não piscar no tema errado.
export const THEME_SCRIPT = `(function () {
  var theme
  try { theme = localStorage.getItem('${THEME_STORAGE_KEY}') } catch (e) {}
  var dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.classList.toggle('dark', dark)
  var meta = document.createElement('meta')
  meta.name = 'theme-color'
  meta.content = dark ? '${THEME_COLORS.dark}' : '${THEME_COLORS.light}'
  document.head.append(meta)
})()`

const applyToggle = () => {
  const isDark = document.documentElement.classList.toggle('dark')

  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', isDark ? THEME_COLORS.dark : THEME_COLORS.light)

  try {
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light')
  } catch {
    // Sem acesso ao localStorage, a escolha vale só para esta visita.
  }
}

export const toggleTheme = () => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduceMotion || !document.startViewTransition) {
    applyToggle()
    return
  }

  document.startViewTransition(applyToggle)
}
