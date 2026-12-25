import { describe, expect, it } from 'vitest'

import {
  MAX_NAME_LENGTH, MAX_PARTICIPANTS, Room, RoomAction, RoomError, applyAction, createRoom, getRoomView, joinRoom,
  parseMessage, parseRoomOptions, summarizeVotes,
} from './room'
import { MAX_TASK_LENGTH } from './share'

const HOST_KEY = 'host-key-0123456789'
const GUEST_KEY = 'guest-key-0123456789'

const HOST = 1
const GUEST = 2

const join = (room: Room, key: string, name: string) => {
  const joined = joinRoom(room, { type: 'join', key, name })
  if (!joined) throw new Error('Sala cheia')
  return joined
}

const newRoom = () =>
  join(join(createRoom({ scaleId: 'poker', task: 'Login' }, HOST_KEY, 1000), HOST_KEY, 'Ana'), GUEST_KEY, 'Bia')

const everyone = (room: Room) => new Set(room.participants.map(({ id }) => id))

const apply = (room: Room, id: number, action: RoomAction, onlineIds = everyone(room)) => {
  const result = applyAction(room, id, action, onlineIds)
  if (typeof result === 'string') throw new Error(result)
  return result
}

const vote = (uncertainty: number, complexity: number): RoomAction =>
  ({ type: 'vote', vote: { uncertainty, complexity } })

const votedRoom = () => apply(apply(newRoom(), HOST, vote(3, 1)), GUEST, vote(0, 4))

const getVotes = (room: Room, ownId: number) =>
  getRoomView(room, ownId, everyone(room)).participants.map((participant) => participant.vote)

describe('votação', () => {
  it('antes da revelação, mostra quem votou e só o próprio voto', () => {
    const view = getRoomView(votedRoom(), GUEST, new Set([GUEST]))

    expect(view.participants).toEqual([
      { id: HOST, name: 'Ana', isHost: true, isOnline: false, hasVoted: true, vote: null },
      { id: GUEST, name: 'Bia', isHost: false, isOnline: true, hasVoted: true, vote: { uncertainty: 0, complexity: 4 } },
    ])
  })

  it('nunca expõe as chaves', () => {
    const json = JSON.stringify(getRoomView(apply(votedRoom(), HOST, { type: 'reveal' }), GUEST, new Set()))

    expect(json).not.toContain(HOST_KEY)
    expect(json).not.toContain(GUEST_KEY)
  })

  it('mostra todos os votos depois da revelação', () => {
    expect(getVotes(apply(votedRoom(), HOST, { type: 'reveal' }), GUEST))
      .toEqual([{ uncertainty: 3, complexity: 1 }, { uncertainty: 0, complexity: 4 }])
  })

  it('deixa trocar o voto até a revelação', () => {
    const changed = apply(votedRoom(), GUEST, vote(2, 2))
    expect(getVotes(changed, GUEST)[1]).toEqual({ uncertainty: 2, complexity: 2 })

    const revealed = apply(changed, HOST, { type: 'reveal' })
    expect(applyAction(revealed, GUEST, vote(0, 0), new Set())).toBe('alreadyRevealed')
  })

  it('uma votação nova limpa os votos e tira quem saiu', () => {
    const revealed = apply(votedRoom(), HOST, { type: 'reveal' })
    const room = apply(revealed, HOST, { type: 'start', task: 'Busca' }, new Set([HOST]))

    expect(room).toMatchObject({ task: 'Busca', round: 2, isRevealed: false })
    expect(room.participants).toEqual([{ id: HOST, key: HOST_KEY, name: 'Ana', vote: null }])
  })

  it.each<[string, Room, number, RoomAction, RoomError]>([
    ['revelar sem ser quem criou a sala', votedRoom(), GUEST, { type: 'reveal' }, 'notHost'],
    ['começar outra sem ser quem criou a sala', votedRoom(), GUEST, { type: 'start', task: '' }, 'notHost'],
    ['revelar sem votos', newRoom(), HOST, { type: 'reveal' }, 'noVotes'],
    ['votar sem ter entrado', newRoom(), 99, vote(0, 0), 'notJoined'],
  ])('não deixa %s', (_, room, id, action, error) => {
    expect(applyAction(room, id, action, everyone(room))).toBe(error)
  })
})

describe('entrada', () => {
  it('quem volta com a mesma chave mantém o lugar e o voto', () => {
    const room = join(votedRoom(), GUEST_KEY, 'Beatriz')

    expect(room.participants).toHaveLength(2)
    expect(room.participants[1]).toMatchObject({ id: GUEST, name: 'Beatriz', vote: { uncertainty: 0, complexity: 4 } })
  })

  it('recusa gente nova na sala cheia, menos quem a criou', () => {
    const full = Array.from({ length: MAX_PARTICIPANTS }).reduce<Room>(
      (room, _, index) => join(room, `person-key-${index}-0123456789`, `Pessoa ${index}`),
      createRoom({ scaleId: 'poker', task: '' }, HOST_KEY, 1000),
    )

    expect(joinRoom(full, { type: 'join', key: GUEST_KEY, name: 'Bia' })).toBeNull()
    expect(join(full, HOST_KEY, 'Ana').participants).toHaveLength(MAX_PARTICIPANTS + 1)
  })
})

describe('mensagens', () => {
  it('limpa e limita os textos', () => {
    expect(parseMessage(JSON.stringify({ type: 'join', key: GUEST_KEY, name: `  ${'a'.repeat(99)}` })))
      .toEqual({ type: 'join', key: GUEST_KEY, name: 'a'.repeat(MAX_NAME_LENGTH) })
    expect(parseMessage(JSON.stringify({ type: 'start', task: 'a'.repeat(999) })))
      .toEqual({ type: 'start', task: 'a'.repeat(MAX_TASK_LENGTH) })
  })

  it('guarda só os níveis do voto', () => {
    expect(parseMessage(JSON.stringify({ type: 'vote', vote: { uncertainty: 1, complexity: 2, extra: 'x' } })))
      .toEqual({ type: 'vote', vote: { uncertainty: 1, complexity: 2 } })
  })

  it.each([
    'x',
    'null',
    '{}',
    '{"type":"outra"}',
    '{"type":"vote","vote":{"uncertainty":5,"complexity":0}}',
    '{"type":"join","key":"curta","name":"Bia"}',
    `{"type":"join","key":"${GUEST_KEY}","name":"  "}`,
  ])('recusa %s', (data) => expect(parseMessage(data)).toBeNull())
})

describe('parseRoomOptions', () => {
  it('exige uma escala válida e deixa o título opcional', () => {
    expect(parseRoomOptions({ scaleId: 'fibonacci' })).toEqual({ scaleId: 'fibonacci', task: '' })
    expect(parseRoomOptions({ scaleId: 'outra' })).toBeNull()
    expect(parseRoomOptions(null)).toBeNull()
  })
})

describe('summarizeVotes', () => {
  it.each([
    ['single', [[1, 2]]],
    ['same', [[1, 2], [1, 2]]],
    ['samePoints', [[3, 1], [0, 4]]],
    ['uncertainty', [[0, 1], [3, 2]]],
    ['complexity', [[1, 0], [1, 4]]],
    ['both', [[0, 0], [2, 2]]],
  ])('reconhece %s', (agreement, votes) => {
    const estimates = votes.map(([uncertainty, complexity]) => ({ uncertainty, complexity }))
    expect(summarizeVotes(estimates)?.agreement).toBe(agreement)
  })

  it('acha o menor e o maior voto', () => {
    const votes = [{ uncertainty: 2, complexity: 2 }, { uncertainty: 0, complexity: 1 }, { uncertainty: 4, complexity: 3 }]

    expect(summarizeVotes(votes)).toMatchObject({ lowest: votes[1], highest: votes[2] })
    expect(summarizeVotes([])).toBeNull()
  })
})
