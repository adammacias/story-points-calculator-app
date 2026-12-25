import { DICTIONARIES } from '@/lib/i18n'
import { renderOpengraphImage } from '@/lib/opengraph-image'

const { room } = DICTIONARIES['pt-br']

export const alt = room.title
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return renderOpengraphImage({ title: room.title, tagline: room.description })
}
