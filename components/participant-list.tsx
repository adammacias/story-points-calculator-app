import { CheckOutlined } from '@ant-design/icons'

import { Scale, getPoints } from '@/lib/estimate'
import { Dictionary } from '@/lib/i18n'
import { ParticipantView, RoomView } from '@/lib/room'

// "Ana Souza" vira "AS", e "Bia" vira "BI". Array.from não parte um emoji ao meio.
export const getInitials = (name: string) => {
  const words = name.split(/\s+/)
  const letters = words.length > 1
    ? words.slice(0, 2).map((word) => Array.from(word)[0])
    : Array.from(name).slice(0, 2)
  return letters.join('').toUpperCase()
}

type ParticipantListProps = {
  room: RoomView;
  scale: Scale;
  messages: Dictionary;
};

export const ParticipantList: React.FC<ParticipantListProps> = ({ room, scale, messages }) => {
  const getState = ({ hasVoted, isOnline }: ParticipantView) => {
    if (hasVoted) return messages.room.voted
    if (room.isRevealed) return messages.room.didNotVote
    return isOnline ? messages.room.thinking : messages.room.left
  }

  const getTags = ({ id, isHost, isOnline, hasVoted }: ParticipantView) => [
    id === room.ownId && messages.room.you,
    isHost && messages.room.host,
    !isOnline && (hasVoted || room.isRevealed) && messages.room.left.toLowerCase(),
  ].filter(Boolean).join(', ')

  return (
    <section className="text-left">
      <h3 className="font-medium">{messages.room.people} ({room.participants.length})</h3>
      <ul className="mt-2 border-t border-gray-200 dark:border-gray-700">
        {room.participants.map((participant) => {
          const { id, name, vote, isOnline, hasVoted } = participant
          const tags = getTags(participant)

          return (
            <li key={id} className="flex items-center gap-3 py-3 border-b border-gray-200 dark:border-gray-700">
              <span aria-hidden className={`avatar ${isOnline ? '' : 'opacity-50'}`}>{getInitials(name)}</span>
              <span className="flex-1 min-w-0">
                <span className="font-medium wrap-anywhere">{name}</span>
                {tags && <span className="text-sm text-gray-600 dark:text-gray-400"> ({tags})</span>}
                {room.isRevealed && vote && (
                  <span className="block text-sm text-gray-600 dark:text-gray-400">
                    <span className="inline-block">{messages.uncertainty}: {messages.levels[vote.uncertainty]} ·</span>
                    {' '}
                    <span className="inline-block">{messages.complexity}: {messages.levels[vote.complexity]}</span>
                  </span>
                )}
              </span>
              {room.isRevealed && vote ? (
                <strong className="shrink-0">{messages.points(getPoints(vote, scale))}</strong>
              ) : (
                <span className="flex items-center gap-1.5 shrink-0">
                  {hasVoted && <CheckOutlined aria-hidden />}
                  {getState(participant)}
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
