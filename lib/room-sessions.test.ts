import { describe, expect, it } from 'vitest'

import { MAX_SESSIONS, addSession, parseRoomHash, parseSessions } from './room-sessions'

const ROOM_ID = '0123456789abcdef0123456789abcdef'

const session = (roomId: string, name = 'Ana') => ({ roomId, key: 'chave', name })

describe('salas salvas', () => {
  it('troca a sessão da mesma sala e a põe primeiro', () => {
    expect(addSession([session('b'), session('a')], session('a', 'Bia'))).toEqual([session('a', 'Bia'), session('b')])
  })

  it('descarta as mais antigas ao passar do limite', () => {
    const full = Array.from({ length: MAX_SESSIONS }, (_, index) => session(`${index}`))
    expect(addSession(full, session('nova'))).toHaveLength(MAX_SESSIONS)
  })

  it('ignora o que não for uma sessão válida', () => {
    expect(parseSessions([null, {}, { ...session('a'), key: 1 }, session('')])).toEqual([])
    expect(parseSessions('x')).toEqual([])
    expect(parseSessions([session('a')])).toEqual([session('a')])
  })
})

describe('parseRoomHash', () => {
  it.each([
    [`#${ROOM_ID}`, ROOM_ID],
    ['', null],
    ['#u=1&c=2&s=poker', null],
    [`#${ROOM_ID}0`, null],
  ])('lê %s', (hash, roomId) => expect(parseRoomHash(hash)).toBe(roomId))
})
