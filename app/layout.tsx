import type { Metadata } from 'next'
import './globals.css'
import { Inter } from 'next/font/google'

import { THEME_SCRIPT } from '@/lib/theme'

const inter = Inter({ subsets: ['latin'] })

const title = 'Calculadora de Story Points'
const description = 'Estime tarefas em story points a partir da incerteza e da complexidade, na escala de Fibonacci.'

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  )
}
