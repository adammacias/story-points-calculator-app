export const THEME_STORAGE_KEY = 'theme'

// Roda antes da primeira pintura, para a página não piscar no tema errado.
export const THEME_SCRIPT = `(function () {
  var theme
  try { theme = localStorage.getItem('${THEME_STORAGE_KEY}') } catch (e) {}
  var dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.classList.toggle('dark', dark)
})()`

const applyToggle = () => {
  const isDark = document.documentElement.classList.toggle('dark')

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
