import type { Metadata } from 'next'

import { DICTIONARIES, LOCALE_PATHS, Locale } from './i18n'
import { getManifestPath } from './manifest'

export const getMetadata = (locale: Locale): Metadata => {
  const { title, shortTitle, description, openGraphLocale } = DICTIONARIES[locale]

  return {
    title,
    description,
    manifest: getManifestPath(locale),
    // O nome embaixo do ícone no iPhone.
    appleWebApp: { title: shortTitle },
    alternates: {
      canonical: LOCALE_PATHS[locale],
      languages: {
        en: LOCALE_PATHS.en,
        'pt-BR': LOCALE_PATHS['pt-br'],
        'x-default': LOCALE_PATHS.en,
      },
    },
    openGraph: {
      title,
      description,
      locale: openGraphLocale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
    },
  }
}
