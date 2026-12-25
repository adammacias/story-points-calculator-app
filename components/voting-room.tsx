"use client";

import { useState, useSyncExternalStore } from 'react'

import { CopyButton } from '@/components/copy-button'
import { EstimateResult } from '@/components/estimate-result'
import { LevelFields } from '@/components/level-fields'
import { ParticipantList, getInitials } from '@/components/participant-list'
import { RoomLayout } from '@/components/room-layout'
import { ScaleTable } from '@/components/scale-table'
import { STATUS_COLORS } from '@/components/status-colors'
import { Estimate, Status, getPoints, getStatus } from '@/lib/estimate'
import { DICTIONARIES, Locale, ROOM_PATHS } from '@/lib/i18n'
import { RoomAction, RoomView, summarizeVotes } from '@/lib/room'
import { INITIAL_STATE, createRoomConnection } from '@/lib/room-connection'
import { RoomSession } from '@/lib/room-sessions'
import { getScale } from '@/lib/scale'
import { MAX_TASK_LENGTH } from '@/lib/share'

type RoundProps = {
  locale: Locale;
  room: RoomView;
  isOnline: boolean;
  onAct: (action: RoomAction) => void;
};

const NO_VOTE: Estimate = { uncertainty: 0, complexity: 0 }

// Mais iniciais que isto não cabem na célula, então entra a quantidade.
const MAX_INITIALS = 2

const isSameEstimate = (first: Estimate | null, second: Estimate) =>
  first?.uncertainty === second.uncertainty && first.complexity === second.complexity

const Round: React.FC<RoundProps> = ({ locale, room, isOnline, onAct }) => {
  const messages = DICTIONARIES[locale]

  const { participants, isRevealed, scaleId, task } = room

  const own = participants.find(({ id }) => id === room.ownId)

  const [draft, setDraft] = useState(own?.vote ?? NO_VOTE)

  const [nextTask, setNextTask] = useState('')

  const scale = getScale(scaleId)

  const votes = participants.flatMap(({ vote }) => vote ?? [])

  const summary = isRevealed ? summarizeVotes(votes) : null

  const isAgreed = summary?.agreement === 'same' || summary?.agreement === 'single'

  const shown = summary ? summary.highest : draft

  const status: Status = summary && !isAgreed ? 'warning' : getStatus(shown)

  const votedCount = participants.filter(({ hasVoted }) => hasVoted).length

  const isSent = isSameEstimate(own?.vote ?? null, draft)

  const canVote = isOnline && !isSent

  const canReveal = isOnline && votedCount > 0

  const formatPoints = (estimate: Estimate) => getPoints(estimate, scale).toLocaleString(messages.htmlLang)

  const getRange = (lowest: Estimate, highest: Estimate) => {
    const highestPoints = messages.points(getPoints(highest, scale))
    return formatPoints(lowest) === formatPoints(highest)
      ? highestPoints
      : messages.room.range(formatPoints(lowest), highestPoints)
  }

  const getNote = (estimate: Estimate) => {
    const voters = participants.filter(({ vote }) => isSameEstimate(vote, estimate))
    return voters.length > MAX_INITIALS
      ? `${voters.length} ×`
      : voters.map(({ name }) => getInitials(name)).join(' ')
  }

  const handleStart = (event: React.FormEvent) => {
    event.preventDefault()
    if (isOnline) onAct({ type: 'start', task: nextTask })
  }

  return (
    <RoomLayout locale={locale} status={status}>
      <section
        role="status"
        aria-label={messages.result}
        className={`result grid content-center gap-2 px-6 pt-20 pb-8 ${STATUS_COLORS[status]}`}
        style={{ gridArea: 'result' }}
      >
        {summary && (
          <p className="text-xl font-medium sm:text-2xl fade-in">{messages.room.agreement[summary.agreement]}</p>
        )}
        {summary && !isAgreed ? (
          <p className="order-first text-4xl font-bold leading-normal sm:text-5xl fade-in">
            {getRange(summary.lowest, summary.highest)}
          </p>
        ) : (
          <EstimateResult estimate={shown} scale={scale} messages={messages} />
        )}
      </section>

      <div
        className="grid content-start lg:content-center w-full max-w-[640px] gap-8 px-6 py-8 justify-self-center lg:px-10 lg:pt-20"
        style={{ gridArea: 'form' }}
      >
        <div className="grid justify-items-center gap-4">
          <h2 className="text-2xl font-bold wrap-anywhere">{task || messages.untitledTask}</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <CopyButton
              label={messages.room.invite}
              copiedLabel={messages.copied}
              errorLabel={messages.copyError}
              getText={() => `${location.origin}${ROOM_PATHS[locale]}${location.hash}`}
            />
          </div>
          <p role="status" className="font-medium empty:hidden">{!isOnline && messages.room.offline}</p>
        </div>

        {isRevealed ? (
          <ScaleTable estimates={votes} scale={scale} messages={messages} getNote={getNote} />
        ) : (
          <div className="grid min-w-0 gap-8">
            <LevelFields
              estimate={draft}
              messages={messages}
              onChange={changes => setDraft({ ...draft, ...changes })}
            />
            <div className="grid justify-items-center gap-3">
              <button
                type="button"
                className="button button-primary"
                aria-disabled={!canVote}
                onClick={() => canVote && onAct({ type: 'vote', vote: draft })}
              >
                {own?.hasVoted ? messages.room.changeVote : messages.room.vote}
              </button>
              <p role="status" className="text-sm min-h-5">{isSent && messages.room.voteSent}</p>
            </div>
          </div>
        )}

        <ParticipantList room={room} scale={scale} messages={messages} />

        {own?.isHost && !isRevealed && (
          <div className="grid justify-items-center gap-3">
            <button
              type="button"
              className="button"
              aria-disabled={!canReveal}
              onClick={() => canReveal && onAct({ type: 'reveal' })}
            >
              {messages.room.reveal}
            </button>
            <p className="text-sm">{messages.room.revealHint(votedCount, participants.length)}</p>
          </div>
        )}

        {own?.isHost && isRevealed && (
          <form className="grid gap-4" onSubmit={handleStart}>
            <input
              type="text"
              aria-label={messages.room.nextTask}
              placeholder={messages.room.nextTask}
              maxLength={MAX_TASK_LENGTH}
              autoComplete="off"
              className="field"
              value={nextTask}
              onChange={event => setNextTask(event.target.value)}
            />
            <div className="flex flex-wrap justify-center gap-3">
              <button type="submit" className="button button-primary" aria-disabled={!isOnline}>
                {messages.room.start}
              </button>
              <button
                type="button"
                className="button"
                aria-disabled={!isOnline}
                onClick={() => isOnline && onAct({ type: 'start', task })}
              >
                {messages.room.voteAgain}
              </button>
            </div>
          </form>
        )}

        {!own?.isHost && isRevealed && <p className="text-sm">{messages.room.waitHost}</p>}
      </div>
    </RoomLayout>
  )
}

type VotingRoomProps = {
  locale: Locale;
  session: RoomSession;
};

export const VotingRoom: React.FC<VotingRoomProps> = ({ locale, session }) => {
  const messages = DICTIONARIES[locale].room

  const [connection] = useState(() =>
    createRoomConnection(session.roomId, { key: session.key, name: session.name }))

  const { status, room } = useSyncExternalStore(connection.subscribe, connection.getState, () => INITIAL_STATE)

  const isClosed = status === 'gone' || status === 'full' || status === 'flood'

  if (room && !isClosed) {
    return (
      <Round
        // Cada votação começa com os controles zerados.
        key={room.round}
        locale={locale}
        room={room}
        isOnline={status === 'online'}
        onAct={connection.act}
      />
    )
  }

  return (
    <RoomLayout locale={locale}>
      <div className="grid self-center gap-6 px-6 justify-items-center col-span-full row-span-full">
        <p role="status" className="text-2xl">{messages[status === 'online' ? 'connecting' : status]}</p>
        {status === 'gone' && (
          <button type="button" className="button button-primary" onClick={() => { location.hash = '' }}>
            {messages.newRoom}
          </button>
        )}
        {(status === 'full' || status === 'flood') && (
          <button type="button" className="button button-primary" onClick={() => location.reload()}>
            {messages.retry}
          </button>
        )}
      </div>
    </RoomLayout>
  )
}
