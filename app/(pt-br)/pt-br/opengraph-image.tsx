import { DICTIONARIES } from '@/lib/i18n'
import { renderOpengraphImage } from '@/lib/opengraph-image'

export const alt = DICTIONARIES['pt-br'].title
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return renderOpengraphImage(DICTIONARIES['pt-br'])
}
