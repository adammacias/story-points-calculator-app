import type { MetadataRoute } from 'next'

import { DICTIONARIES, LOCALE_PATHS, Locale } from './i18n'
import { THEME_COLORS } from './theme'

export const getManifestPath = (locale: Locale) => `${LOCALE_PATHS[locale]}manifest.webmanifest`

// Só o nome e a descrição mudam com o idioma. `id` e `start_url` são os mesmos,
// para ser um app só, que abre no último idioma escolhido.
export const getManifest = (locale: Locale): MetadataRoute.Manifest => {
  const { htmlLang, title, shortTitle, description } = DICTIONARIES[locale]

  return {
    id: '/',
    start_url: '/',
    scope: '/',
    lang: htmlLang,
    name: title,
    short_name: shortTitle,
    description,
    display: 'standalone',
    background_color: THEME_COLORS.light,
    theme_color: THEME_COLORS.light,
    categories: ['productivity'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}

export const createManifestResponse = (locale: Locale) =>
  Response.json(getManifest(locale), { headers: { 'Content-Type': 'application/manifest+json' } })
