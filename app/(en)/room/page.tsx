import { RoomPage } from '@/components/room-page'
import { getRoomMetadata } from '@/lib/metadata'

export const metadata = getRoomMetadata('en')

export default function EnglishRoomPage() {
  return <RoomPage locale="en" />
}
