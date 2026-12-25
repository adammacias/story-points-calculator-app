import { Document } from '@/components/document'
import { getMetadata } from '@/lib/metadata'

export const metadata = getMetadata('pt-br')

export default function PortugueseLayout({ children }: { children: React.ReactNode }) {
  return <Document locale="pt-br">{children}</Document>
}
