import { Document } from '@/components/document'
import { getMetadata } from '@/lib/metadata'

export const metadata = getMetadata('en')

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <Document locale="en">{children}</Document>
}
