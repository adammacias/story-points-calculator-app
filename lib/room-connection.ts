import { CLOSE_CODES, ClientMessage, JoinMessage, RoomAction, RoomOptions, RoomView, ServerMessage } from './room'

const LOCAL_ROOMS_URL = 'http://localhost:8787'

// Vazio em produção enquanto o servidor não for configurado: o app esconde as salas.
export const ROOMS_URL = process.env.NEXT_PUBLIC_ROOMS_URL
  ?? (process.env.NODE_ENV === 'development' ? LOCAL_ROOMS_URL : '')

export const HEARTBEAT_MS = 60_000

export const PONG_TIMEOUT_MS = 10_000

const MIN_RETRY_MS = 1000

const MAX_RETRY_MS = 15_000

export type ConnectionStatus = 'connecting' | 'online' | 'offline' | keyof typeof CLOSE_CODES;

export type ConnectionState = {
  status: ConnectionStatus;
  room: RoomView | null;
};

export const INITIAL_STATE: ConnectionState = { status: 'connecting', room: null }

export type CreatedRoom = { roomId: string; hostKey: string };

export const createRoom = async (options: RoomOptions): Promise<CreatedRoom | 'limit' | 'error'> => {
  try {
    const response = await fetch(`${ROOMS_URL}/rooms`, { method: 'POST', body: JSON.stringify(options) })
    if (response.status === 429) return 'limit'
    return response.ok ? await response.json() as CreatedRoom : 'error'
  } catch {
    return 'error'
  }
}

const getClosedStatus = (code: number) =>
  (Object.keys(CLOSE_CODES) as (keyof typeof CLOSE_CODES)[]).find((status) => CLOSE_CODES[status] === code)

// Mantém a conexão com a sala enquanto alguém estiver inscrito, e reconecta quando ela cai.
export const createRoomConnection = (roomId: string, join: Omit<JoinMessage, 'type'>) => {
  const listeners = new Set<() => void>()
  let state = INITIAL_STATE
  let socket: WebSocket | null = null
  let retryDelay = MIN_RETRY_MS
  let retryTimer: ReturnType<typeof setTimeout> | undefined
  let heartbeatTimer: ReturnType<typeof setInterval> | undefined
  let pongTimer: ReturnType<typeof setTimeout> | undefined

  const update = (changes: Partial<ConnectionState>) => {
    state = { ...state, ...changes }
    listeners.forEach((listener) => listener())
  }

  const send = (message: ClientMessage) => {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message))
  }

  // Sem internet, o navegador pode demorar minutos para avisar que a conexão fechou.
  const disconnect = () => {
    clearTimeout(retryTimer)
    clearInterval(heartbeatTimer)
    clearTimeout(pongTimer)
    const previous = socket
    socket = null
    previous?.close()
  }

  const retry = () => {
    disconnect()
    update({ status: 'offline' })
    // O sorteio evita que o time inteiro volte no mesmo instante.
    retryTimer = setTimeout(connect, retryDelay * (0.5 + Math.random() / 2))
    retryDelay = Math.min(retryDelay * 2, MAX_RETRY_MS)
  }

  const checkConnection = () => {
    if (socket?.readyState !== WebSocket.OPEN) return

    socket.send('ping')
    clearTimeout(pongTimer)
    pongTimer = setTimeout(retry, PONG_TIMEOUT_MS)
  }

  const connect = () => {
    disconnect()
    const current = new WebSocket(`${ROOMS_URL.replace(/^http/, 'ws')}/rooms/${roomId}`)
    socket = current

    current.addEventListener('open', () => {
      if (current !== socket) return

      send({ type: 'join', ...join })
      heartbeatTimer = setInterval(checkConnection, HEARTBEAT_MS)
    })

    current.addEventListener('message', ({ data }) => {
      if (current !== socket) return

      clearTimeout(pongTimer)
      if (data === 'pong') return

      const message = JSON.parse(data) as ServerMessage
      // Um erro só acontece quando a tela estava um instante atrasada, e a sala atual já está a caminho.
      if (message.type !== 'room') return

      retryDelay = MIN_RETRY_MS
      update({ status: 'online', room: message.room })
    })

    current.addEventListener('close', ({ code }) => {
      if (current !== socket) return

      const status = getClosedStatus(code)
      if (!status) {
        retry()
        return
      }

      disconnect()
      update({ status })
    })
  }

  // Ao voltar para a aba ou para a rede, confere na hora em vez de esperar.
  const handleReturn = () => {
    if (document.visibilityState === 'hidden') return

    if (state.status === 'offline') connect()
    else checkConnection()
  }

  const subscribe = (listener: () => void) => {
    if (listeners.size === 0) {
      connect()
      window.addEventListener('online', handleReturn)
      document.addEventListener('visibilitychange', handleReturn)
    }
    listeners.add(listener)

    return () => {
      listeners.delete(listener)
      if (listeners.size > 0) return

      disconnect()
      window.removeEventListener('online', handleReturn)
      document.removeEventListener('visibilitychange', handleReturn)
    }
  }

  return {
    subscribe,
    getState: () => state,
    act: (action: RoomAction) => send(action),
  }
}
