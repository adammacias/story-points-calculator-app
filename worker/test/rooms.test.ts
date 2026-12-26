import { evictDurableObject, runDurableObjectAlarm } from 'cloudflare:test'
import { env, exports } from 'cloudflare:workers'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CLOSE_CODES, ClientMessage, RoomView, ServerMessage } from '../../lib/room'

const ORIGIN = 'https://points.macias.dev'

const GUEST_KEY = 'guest-key-0123456789'

const sockets: WebSocket[] = []

let ip = 0

// Cada pedido vem de um endereço diferente, para um teste não gastar o limite do outro.
const request = (path: string, init: RequestInit = {}, headers: Record<string, string> = {}) =>
  exports.default.fetch(new Request(`https://rooms.test${path}`, {
    ...init,
    headers: { Origin: ORIGIN, 'CF-Connecting-IP': `10.0.0.${ip += 1}`, ...headers },
  }))

const create = async (body: unknown = { scaleId: 'poker', task: 'Login' }) => {
  const response = await request('/rooms', { method: 'POST', body: JSON.stringify(body) })
  expect(response.status).toBe(201)
  return response.json<{ roomId: string; hostKey: string }>()
}

const connect = async (roomId: string) => {
  const { webSocket } = await request(`/rooms/${roomId}`, {}, { Upgrade: 'websocket' })
  if (!webSocket) throw new Error('Sem conexão')

  const messages: ServerMessage[] = []
  let closeCode: number | null = null

  webSocket.addEventListener('message', ({ data }) => {
    messages.push(JSON.parse(String(data)))
  })
  webSocket.addEventListener('close', ({ code }) => { closeCode = code })
  webSocket.accept()
  sockets.push(webSocket)

  return {
    messages,
    close: () => webSocket.close(1000),
    send: (message: ClientMessage | string) =>
      webSocket.send(typeof message === 'string' ? message : JSON.stringify(message)),
    // Espera a sala chegar ao estado descrito.
    waitForRoom: (check: (room: RoomView) => void) => vi.waitFor(() => {
      const last = messages.findLast((message) => message.type === 'room')
      if (!last) throw new Error('Nenhuma sala recebida')
      check(last.room)
    }),
    waitForError: (error: string) =>
      vi.waitFor(() => expect(messages.at(-1)).toEqual({ type: 'error', error })),
    waitForClose: (code: number) => vi.waitFor(() => expect(closeCode).toBe(code)),
  }
}

const join = async (roomId: string, key: string, name: string) => {
  const client = await connect(roomId)
  client.send({ type: 'join', key, name })
  await client.waitForRoom((room) => expect(room.participants.map((person) => person.name)).toContain(name))
  return client
}

const startMeeting = async () => {
  const { roomId, hostKey } = await create()
  const host = await join(roomId, hostKey, 'Ana')
  const guest = await join(roomId, GUEST_KEY, 'Bia')
  return { roomId, hostKey, host, guest }
}

afterEach(() => sockets.splice(0).forEach((socket) => socket.close()))

describe('sala', () => {
  it('esconde os votos até quem criou a sala revelar', async () => {
    const { host, guest } = await startMeeting()

    host.send({ type: 'vote', vote: { uncertainty: 3, complexity: 1 } })
    await guest.waitForRoom((room) => expect(room.participants[0].hasVoted).toBe(true))
    guest.send({ type: 'vote', vote: { uncertainty: 0, complexity: 4 } })
    await host.waitForRoom((room) => expect(room.participants[1].hasVoted).toBe(true))

    // Nada do que chegou ao navegador da Bia conta o voto da Ana.
    guest.messages.forEach((message) => {
      if (message.type === 'room') expect(message.room.participants[0].vote).toBeNull()
    })

    host.send({ type: 'reveal' })
    await guest.waitForRoom((room) => expect(room.participants.map(({ vote }) => vote)).toEqual([
      { uncertainty: 3, complexity: 1 },
      { uncertainty: 0, complexity: 4 },
    ]))

    host.send({ type: 'start', task: 'Busca' })
    await guest.waitForRoom((room) => {
      expect(room).toMatchObject({ task: 'Busca', isRevealed: false })
      expect(room.participants.every(({ hasVoted }) => !hasVoted)).toBe(true)
    })
  })

  it('só quem criou a sala revela', async () => {
    const { guest } = await startMeeting()

    guest.send({ type: 'vote', vote: { uncertainty: 1, complexity: 1 } })
    guest.send({ type: 'reveal' })
    await guest.waitForError('notHost')
  })

  it('mostra quem caiu e devolve o voto a quem reconecta', async () => {
    const { roomId, host, guest } = await startMeeting()

    guest.send({ type: 'vote', vote: { uncertainty: 2, complexity: 1 } })
    await host.waitForRoom((room) => expect(room.participants[1].hasVoted).toBe(true))

    guest.close()
    await guest.waitForClose(1005)
    await host.waitForRoom((room) => expect(room.participants[1].isOnline).toBe(false))

    const returned = await join(roomId, GUEST_KEY, 'Bia')
    await returned.waitForRoom((room) => {
      expect(room.participants).toHaveLength(2)
      expect(room.participants[1]).toMatchObject({ isOnline: true, vote: { uncertainty: 2, complexity: 1 } })
    })
  })

  it('continua de onde parou depois de dormir, sem derrubar ninguém', async () => {
    const { roomId, host, guest } = await startMeeting()

    host.send({ type: 'vote', vote: { uncertainty: 1, complexity: 1 } })
    await guest.waitForRoom((room) => expect(room.participants[0].hasVoted).toBe(true))
    await evictDurableObject(env.ROOMS.getByName(roomId))

    host.send({ type: 'reveal' })
    await guest.waitForRoom((room) => {
      expect(room.participants[0].vote).toEqual({ uncertainty: 1, complexity: 1 })
      expect(room.participants.every(({ isOnline }) => isOnline)).toBe(true)
    })
  })

  it('é apagada no fim do prazo', async () => {
    const { roomId, host } = await startMeeting()

    expect(await runDurableObjectAlarm(env.ROOMS.getByName(roomId))).toBe(true)
    await host.waitForClose(CLOSE_CODES.gone)
    await (await connect(roomId)).waitForClose(CLOSE_CODES.gone)
  })
})

describe('proteções', () => {
  it('avisa quando a sala não existe', async () => {
    await (await connect('0'.repeat(32))).waitForClose(CLOSE_CODES.gone)
  })

  it('recusa mensagens inválidas e votos de quem não entrou', async () => {
    const { roomId } = await create()
    const client = await connect(roomId)

    client.send('x')
    await client.waitForError('invalid')
    client.send('x'.repeat(5000))
    await client.waitForError('invalid')
    client.send({ type: 'vote', vote: { uncertainty: 1, complexity: 1 } })
    await client.waitForError('notJoined')
  })

  it('derruba quem manda mensagens demais', async () => {
    const { guest, host } = await startMeeting()

    Array.from({ length: 60 }).forEach(() => guest.send('x'))
    await guest.waitForClose(CLOSE_CODES.flood)
    await host.waitForRoom((room) => expect(room.participants[1].isOnline).toBe(false))
  })

  it('responde ao ping sem entrar na sala', async () => {
    const { roomId } = await create()
    const response = await request(`/rooms/${roomId}`, {}, { Upgrade: 'websocket' })
    const pong = new Promise((resolve) => {
      response.webSocket?.addEventListener('message', ({ data }) => resolve(data))
    })

    response.webSocket?.accept()
    response.webSocket?.send('ping')
    expect(await pong).toBe('pong')
    response.webSocket?.close()
  })

  it.each([
    ['https://story-points-calculator.macias.dev', 201],
    ['https://story-points-calculator-app-git-feat-x-adam-macias.vercel.app', 201],
    ['http://localhost:3000', 201],
    ['https://outro.com', 403],
    ['https://story-points-calculator-app-x.outro.com/-adam-macias.vercel.app', 403],
    ['https://story-points-calculator.macias.dev.outro.com', 403],
    ['https://points.macias.dev.outro.com', 403],
    ['', 403],
  ])('origem %s recebe %i', async (origin, status) => {
    const init = { method: 'POST', body: JSON.stringify({ scaleId: 'poker' }) }
    const response = await request('/rooms', init, { Origin: origin })

    expect(response.status).toBe(status)
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(status === 201 ? origin : null)
  })

  it('recusa opções inválidas e caminhos desconhecidos', async () => {
    expect((await request('/rooms', { method: 'POST', body: 'x' })).status).toBe(400)
    expect((await request('/rooms', { method: 'POST', body: '{"scaleId":"outra"}' })).status).toBe(400)
    expect((await request('/rooms')).status).toBe(405)
    expect((await request('/outro')).status).toBe(404)
    expect((await request(`/rooms/${'0'.repeat(32)}`)).status).toBe(426)
  })

  it('limita quantas salas um endereço cria por minuto', async () => {
    const init = { method: 'POST', body: JSON.stringify({ scaleId: 'poker' }) }
    const statuses: number[] = []

    for (let index = 0; index < 11; index += 1) {
      statuses.push((await request('/rooms', init, { 'CF-Connecting-IP': '10.1.1.1' })).status)
    }

    expect(statuses.at(0)).toBe(201)
    expect(statuses.at(-1)).toBe(429)
  })
})
