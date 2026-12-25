"use client";

import { useState } from 'react'

import { STATUS_COLORS } from '@/components/status-colors'
import { Dictionary } from '@/lib/i18n'
import { MAX_NAME_LENGTH } from '@/lib/room'
import { createRoom } from '@/lib/room-connection'
import { RoomSession } from '@/lib/room-sessions'
import { scaleStore } from '@/lib/scale-store'
import { MAX_TASK_LENGTH, parseHash } from '@/lib/share'

type RoomEntryProps = {
  // Sem sala no link, a pessoa cria uma.
  roomId: string | null;
  hash: string;
  initialName: string;
  messages: Dictionary;
  onEnter: (session: RoomSession) => void;
};

const createKey = () => crypto.randomUUID()

export const RoomEntry: React.FC<RoomEntryProps> = ({ roomId, hash, initialName, messages, onEnter }) => {
  const { room } = messages

  // Vindo da calculadora, o hash traz o título e a escala.
  const estimate = parseHash(hash)

  const [name, setName] = useState(initialName)

  const [task, setTask] = useState(estimate?.task ?? '')

  const [isCreating, setIsCreating] = useState(false)

  const [error, setError] = useState('')

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (isCreating) return

    if (roomId) {
      onEnter({ roomId, key: createKey(), name: name.trim() })
      return
    }

    setIsCreating(true)
    setError('')
    const created = await createRoom({ task, scaleId: estimate?.scaleId ?? scaleStore.read() })
    setIsCreating(false)

    if (typeof created === 'string') {
      setError(created === 'limit' ? room.createLimit : room.createError)
      return
    }

    onEnter({ roomId: created.roomId, key: created.hostKey, name: name.trim() })
  }

  return (
    <>
      <section
        className={`result grid content-center gap-4 px-6 pt-20 pb-8 ${STATUS_COLORS.ok}`}
        style={{ gridArea: 'result' }}
      >
        <p aria-hidden className="leading-normal text-7xl sm:text-8xl">🗳️</p>
        <p className="text-4xl font-bold sm:text-5xl">{room.title}</p>
        <p className="max-w-xl mx-auto text-xl leading-snug sm:text-2xl">{roomId ? room.invited : room.intro}</p>
      </section>

      <form
        className="grid content-start lg:content-center w-full max-w-[480px] gap-5 px-6 py-8 justify-self-center text-left"
        style={{ gridArea: 'form' }}
        onSubmit={handleSubmit}
      >
        <label className="grid gap-2 font-medium">
          {room.name}
          <input
            type="text"
            required
            // Exige algo além de espaços.
            pattern=".*\S.*"
            maxLength={MAX_NAME_LENGTH}
            autoComplete="nickname"
            placeholder={room.namePlaceholder}
            className="font-normal field"
            value={name}
            onChange={event => setName(event.target.value)}
          />
        </label>

        {!roomId && (
          <label className="grid gap-2 font-medium">
            {room.optionalTask}
            <input
              type="text"
              maxLength={MAX_TASK_LENGTH}
              autoComplete="off"
              placeholder={messages.taskPlaceholder}
              className="font-normal field"
              value={task}
              onChange={event => setTask(event.target.value)}
            />
          </label>
        )}

        <button type="submit" className="button button-primary" aria-disabled={isCreating}>
          {roomId ? room.join : isCreating ? room.creating : room.create}
        </button>
        <p role="alert" className="text-sm empty:hidden">{error}</p>
        <p className="text-sm text-gray-600 dark:text-gray-400">{room.privacy}</p>
      </form>
    </>
  )
}
