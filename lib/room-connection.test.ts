import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CLOSE_CODES, RoomView } from './room'
import { HEARTBEAT_MS, PONG_TIMEOUT_MS, createRoomConnection } from './room-connection'

const ROOM = { round: 1 } as RoomView

class FakeSocket extends EventTarget {
  static readonly OPEN = 1
  static all: FakeSocket[] = []

  readyState = 0
  sent: string[] = []

  constructor(readonly url: string) {
    super()
    FakeSocket.all.push(this)
  }

  send(data: string) {
    this.sent.push(data)
  }

  close() {
    this.readyState = 2
  }

  open() {
    this.readyState = FakeSocket.OPEN
    this.dispatchEvent(new Event('open'))
  }

  receive(data: string) {
    this.dispatchEvent(new MessageEvent('message', { data }))
  }

  drop(code: number) {
    this.readyState = 3
    this.dispatchEvent(Object.assign(new Event('close'), { code }))
  }
}

const last = () => FakeSocket.all[FakeSocket.all.length - 1]

const enter = () => {
  const connection = createRoomConnection('sala', { key: 'chave', name: 'Ana' })
  const leave = connection.subscribe(() => {})
  last().open()
  last().receive(JSON.stringify({ type: 'room', room: ROOM }))
  return { connection, leave }
}

beforeEach(() => {
  FakeSocket.all = []
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', FakeSocket)
  vi.stubGlobal('window', new EventTarget())
  vi.stubGlobal('document', Object.assign(new EventTarget(), { visibilityState: 'visible' }))
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('conexão com a sala', () => {
  it('entra ao abrir e guarda a sala recebida', () => {
    const { connection } = enter()

    expect(JSON.parse(last().sent[0])).toEqual({ type: 'join', key: 'chave', name: 'Ana' })
    expect(connection.getState()).toEqual({ status: 'online', room: ROOM })
  })

  it('reconecta e entra de novo quando a rede cai, sem apagar a tela', () => {
    const { connection } = enter()

    last().drop(1006)
    expect(connection.getState()).toEqual({ status: 'offline', room: ROOM })

    vi.advanceTimersByTime(1000)
    expect(FakeSocket.all).toHaveLength(2)
    last().open()
    expect(last().sent).toHaveLength(1)
  })

  it('percebe a queda quando o servidor para de responder', () => {
    const { connection } = enter()

    vi.advanceTimersByTime(HEARTBEAT_MS)
    last().receive('pong')
    vi.advanceTimersByTime(PONG_TIMEOUT_MS)
    expect(connection.getState().status).toBe('online')

    vi.advanceTimersByTime(HEARTBEAT_MS)
    expect(connection.getState().status).toBe('offline')
  })

  it('volta na hora quando a rede retorna', () => {
    enter()
    last().drop(1006)

    window.dispatchEvent(new Event('online'))
    expect(FakeSocket.all).toHaveLength(2)
  })

  it('não insiste quando a sala acabou', () => {
    const { connection } = enter()

    last().drop(CLOSE_CODES.gone)
    vi.advanceTimersByTime(60_000)
    expect(connection.getState().status).toBe('gone')
    expect(FakeSocket.all).toHaveLength(1)
  })

  it('fecha a conexão ao sair da página', () => {
    const { leave } = enter()

    leave()
    vi.advanceTimersByTime(HEARTBEAT_MS * 2)
    expect(last().readyState).toBe(2)
    expect(FakeSocket.all).toHaveLength(1)
  })
})
