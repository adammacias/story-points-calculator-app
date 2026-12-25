"use client";

import Link from 'next/link'

import { LOCALE_PATHS, Locale, saveLocale } from '@/lib/i18n'

const OTHER_LOCALE = {
  en: { locale: 'pt-br', lang: 'pt-BR', short: 'PT', label: 'Ver em português' },
  'pt-br': { locale: 'en', lang: 'en', short: 'EN', label: 'View in English' },
} as const

type LanguageSwitchProps = {
  locale: Locale;
  hash: string;
};

export const LanguageSwitch: React.FC<LanguageSwitchProps> = ({ locale, hash }) => {
  const other = OTHER_LOCALE[locale]

  return (
    <Link
      href={LOCALE_PATHS[other.locale] + hash}
      hrefLang={other.lang}
      lang={other.lang}
      prefetch={false}
      className="text-sm font-medium toolbar-button"
      aria-label={other.label}
      title={other.label}
      onClick={() => saveLocale(other.locale)}
    >
      {other.short}
    </Link>
  )
}
