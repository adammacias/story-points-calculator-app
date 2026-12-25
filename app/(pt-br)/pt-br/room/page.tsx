import { RoomPage } from '@/components/room-page'
import { getRoomMetadata } from '@/lib/metadata'

export const metadata = getRoomMetadata('pt-br')

export default function PortugueseRoomPage() {
  return <RoomPage locale="pt-br" />
}
