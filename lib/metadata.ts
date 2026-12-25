import type { Metadata } from 'next'

import { DICTIONARIES, LOCALE_PATHS, Locale, ROOM_PATHS } from './i18n'
import { getManifestPath } from './manifest'

type Page = {
  title: string;
  description: string;
  paths: Record<Locale, string>;
};

const getPageMetadata = (locale: Locale, { title, description, paths }: Page): Metadata => {
  const { shortTitle, openGraphLocale } = DICTIONARIES[locale]

  return {
    title,
    description,
    manifest: getManifestPath(locale),
    // O nome embaixo do ícone no iPhone.
    appleWebApp: { title: shortTitle },
    alternates: {
      canonical: paths[locale],
      languages: {
        en: paths.en,
        'pt-BR': paths['pt-br'],
        'x-default': paths.en,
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

export const getMetadata = (locale: Locale) =>
  getPageMetadata(locale, { ...DICTIONARIES[locale], paths: LOCALE_PATHS })

export const getRoomMetadata = (locale: Locale) =>
  getPageMetadata(locale, { ...DICTIONARIES[locale].room, paths: ROOM_PATHS })
