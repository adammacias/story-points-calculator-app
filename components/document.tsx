import '@/app/globals.css'
import { AntdRegistry } from '@ant-design/nextjs-registry'
import { Inter } from 'next/font/google'

import { ServiceWorker } from '@/components/service-worker'
import { WebAnalytics } from '@/components/web-analytics'
import { DICTIONARIES, LOCALE_SCRIPT, Locale } from '@/lib/i18n'
import { THEME_SCRIPT } from '@/lib/theme'

const inter = Inter({ subsets: ['latin'] })

type DocumentProps = {
  locale: Locale;
  children: React.ReactNode;
};

export const Document: React.FC<DocumentProps> = ({ locale, children }) => (
  <html lang={DICTIONARIES[locale].htmlLang} suppressHydrationWarning>
    <head>
      {locale === 'en' && <script dangerouslySetInnerHTML={{ __html: LOCALE_SCRIPT }} />}
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
    </head>
    <body className={inter.className}>
      <AntdRegistry>{children}</AntdRegistry>
      <WebAnalytics />
      <ServiceWorker />
    </body>
  </html>
)
