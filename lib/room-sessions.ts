import { createBrowserStore } from './browser-store'

// Quem a pessoa é em cada sala, para voltar ao mesmo lugar depois de recarregar a página.
export type RoomSession = {
  roomId: string;
  key: string;
  name: string;
};

export const MAX_SESSIONS = 10

const ROOM_ID_PATTERN = /^[\da-f]{32}$/

export const parseRoomHash = (hash: string) => {
  const roomId = hash.replace(/^#/, '')
  return ROOM_ID_PATTERN.test(roomId) ? roomId : null
}

const isSession = (value: unknown): value is RoomSession => {
  const { roomId, key, name } = (value ?? {}) as Partial<Record<keyof RoomSession, unknown>>
  return [roomId, key, name].every((text) => typeof text === 'string' && text !== '')
}

export const parseSessions = (json: unknown): RoomSession[] =>
  Array.isArray(json) ? json.filter(isSession).slice(0, MAX_SESSIONS) : []

// A sala mais recente vem primeiro.
export const addSession = (sessions: RoomSession[], session: RoomSession) =>
  [session, ...sessions.filter(({ roomId }) => roomId !== session.roomId)].slice(0, MAX_SESSIONS)

export const sessionsStore = createBrowserStore<RoomSession[]>('rooms', [], parseSessions)
