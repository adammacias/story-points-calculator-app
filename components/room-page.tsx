"use client";

import { RoomEntry } from '@/components/room-entry'
import { RoomLayout } from '@/components/room-layout'
import { VotingRoom } from '@/components/voting-room'
import { useBrowserStore } from '@/lib/browser-store'
import { DICTIONARIES, Locale } from '@/lib/i18n'
import { ROOMS_URL } from '@/lib/room-connection'
import { RoomSession, addSession, parseRoomHash, sessionsStore } from '@/lib/room-sessions'
import { useHash } from '@/lib/use-hash'

export const RoomPage: React.FC<{ locale: Locale }> = ({ locale }) => {
  const messages = DICTIONARIES[locale]

  const hash = useHash()

  const sessions = useBrowserStore(sessionsStore)

  const roomId = hash === null ? null : parseRoomHash(hash)

  const session = sessions.find((saved) => saved.roomId === roomId)

  const handleEnter = (entered: RoomSession) => {
    sessionsStore.write(addSession(sessionsStore.read(), entered))
    if (entered.roomId !== roomId) location.hash = entered.roomId
  }

  if (ROOMS_URL && session) {
    return <VotingRoom key={session.roomId} locale={locale} session={session} />
  }

  return (
    <RoomLayout locale={locale}>
      {ROOMS_URL && hash !== null ? (
        <RoomEntry
          key={roomId ?? 'new'}
          roomId={roomId}
          hash={hash}
          initialName={sessions[0]?.name ?? ''}
          messages={messages}
          onEnter={handleEnter}
        />
      ) : (
        <p role="status" className="self-center px-6 text-xl col-span-full row-span-full">
          {!ROOMS_URL && messages.room.unavailable}
        </p>
      )}
    </RoomLayout>
  )
}
