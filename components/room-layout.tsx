"use client";

import { HomeOutlined } from '@ant-design/icons'
import Link from 'next/link'

import { LanguageSwitch } from '@/components/language-switch'
import { ThemeToggle } from '@/components/theme-toggle'
import { Status } from '@/lib/estimate'
import { DICTIONARIES, LOCALE_PATHS, Locale, ROOM_PATHS } from '@/lib/i18n'
import { useHash } from '@/lib/use-hash'

type RoomLayoutProps = {
  locale: Locale;
  status?: Status;
  children: React.ReactNode;
};

// A moldura das telas da sala: barra de botões, resultado de um lado e controles do outro.
export const RoomLayout: React.FC<RoomLayoutProps> = ({ locale, status = 'ok', children }) => {
  const messages = DICTIONARIES[locale]

  const hash = useHash() ?? ''

  return (
    <main data-status={status} className="relative min-h-dvh text-center">
      <div className="toolbar">
        <Link
          href={LOCALE_PATHS[locale]}
          className="toolbar-button"
          aria-label={messages.room.backToCalculator}
          title={messages.room.backToCalculator}
        >
          <HomeOutlined aria-hidden />
        </Link>
        <LanguageSwitch locale={locale} hash={hash} paths={ROOM_PATHS} />
        <ThemeToggle label={messages.toggleTheme} />
      </div>

      <h1 className="sr-only">{messages.room.title}</h1>
      {children}
    </main>
  )
}
