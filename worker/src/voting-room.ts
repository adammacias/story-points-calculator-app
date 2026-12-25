import { DurableObject } from 'cloudflare:workers'

import {
  CLOSE_CODES, ClientMessage, JoinMessage, Room, RoomOptions, ServerMessage, applyAction, createRoom, findParticipant,
  getRoomView, joinRoom, parseMessage,
} from '../../lib/room'

export const ROOM_LIFETIME_MS = 24 * 60 * 60 * 1000

// Mais conexões que pessoas, porque alguém pode abrir a sala em duas abas.
const MAX_CONNECTIONS = 100

const MAX_MESSAGE_LENGTH = 2000

const FLOOD_WINDOW_MS = 10_000

const MAX_MESSAGES_PER_WINDOW = 50

const ROOM_KEY = 'room'

type Connection = { participantId: number };

type MessageCount = { startedAt: number; total: number };

// Uma instância por sala. Ela dorme entre as mensagens sem derrubar as conexões,
// então tudo o que precisa sobreviver fica no armazenamento ou preso à conexão.
export class VotingRoom extends DurableObject {
  private messageCounts = new WeakMap<WebSocket, MessageCount>()

  constructor(ctx: DurableObjectState, env: Cloudflare.Env) {
    super(ctx, env)
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'))
  }

  async create(options: RoomOptions, hostKey: string) {
    const expiresAt = Date.now() + ROOM_LIFETIME_MS

    this.write(createRoom(options, hostKey, expiresAt))
    await this.ctx.storage.setAlarm(expiresAt)
  }

  async fetch() {
    const { 0: client, 1: server } = new WebSocketPair()
    const isFull = this.ctx.getWebSockets().length >= MAX_CONNECTIONS

    this.ctx.acceptWebSocket(server)

    // O navegador não lê a resposta de uma conexão recusada, só o código de fechamento.
    if (!this.read()) {
      server.close(CLOSE_CODES.gone)
    } else if (isFull) {
      server.close(CLOSE_CODES.full)
    }

    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(socket: WebSocket, data: string | ArrayBuffer) {
    // Mensagens que já estavam a caminho quando a conexão foi fechada.
    if (socket.readyState !== WebSocket.OPEN) return

    if (this.isFlooding(socket)) {
      socket.close(CLOSE_CODES.flood)
      return
    }

    const room = this.read()
    if (!room) {
      socket.close(CLOSE_CODES.gone)
      return
    }

    const isValid = typeof data === 'string' && data.length <= MAX_MESSAGE_LENGTH
    const message = isValid ? parseMessage(data) : null

    if (message) {
      this.handleMessage(socket, room, message)
    } else {
      this.send(socket, { type: 'error', error: 'invalid' })
    }
  }

  async webSocketClose(socket: WebSocket) {
    // Sem esta resposta, o navegador demora a perceber que a conexão fechou.
    socket.close()
    this.handleDisconnect(socket)
  }

  async webSocketError(socket: WebSocket) {
    this.handleDisconnect(socket)
  }

  async alarm() {
    this.ctx.getWebSockets().forEach((socket) => socket.close(CLOSE_CODES.gone))
    await this.ctx.storage.deleteAll()
  }

  private handleMessage(socket: WebSocket, room: Room, message: ClientMessage) {
    if (message.type === 'join') {
      this.handleJoin(socket, room, message)
      return
    }

    const participantId = this.getParticipantId(socket)
    const result = participantId === null
      ? 'notJoined'
      : applyAction(room, participantId, message, this.getOnlineIds())

    if (typeof result === 'string') {
      this.send(socket, { type: 'error', error: result })
      return
    }

    this.write(result)
    this.broadcast(result)
  }

  private handleJoin(socket: WebSocket, room: Room, message: JoinMessage) {
    const joined = joinRoom(room, message)
    const participant = joined && findParticipant(joined, message.key)

    if (!participant) {
      socket.close(CLOSE_CODES.full)
      return
    }

    socket.serializeAttachment({ participantId: participant.id } satisfies Connection)
    this.write(joined)
    this.broadcast(joined)
  }

  private handleDisconnect(socket: WebSocket) {
    const room = this.read()
    if (room && this.getParticipantId(socket) !== null) this.broadcast(room, socket)
  }

  private isFlooding(socket: WebSocket) {
    const now = Date.now()
    const current = this.messageCounts.get(socket)
    const count = current && now - current.startedAt < FLOOD_WINDOW_MS ? current : { startedAt: now, total: 0 }

    count.total += 1
    this.messageCounts.set(socket, count)
    return count.total > MAX_MESSAGES_PER_WINDOW
  }

  private read() {
    return this.ctx.storage.kv.get<Room>(ROOM_KEY)
  }

  private write(room: Room) {
    this.ctx.storage.kv.put(ROOM_KEY, room)
  }

  private getParticipantId(socket: WebSocket) {
    const connection = socket.deserializeAttachment() as Connection | null
    return connection?.participantId ?? null
  }

  private getOpenSockets(closing?: WebSocket) {
    return this.ctx.getWebSockets().filter((socket) => socket !== closing && socket.readyState === WebSocket.OPEN)
  }

  private getOnlineIds(closing?: WebSocket) {
    const ids = this.getOpenSockets(closing).map((socket) => this.getParticipantId(socket))
    return new Set(ids.filter((id) => id !== null))
  }

  private broadcast(room: Room, closing?: WebSocket) {
    const onlineIds = this.getOnlineIds(closing)

    this.getOpenSockets(closing).forEach((socket) => {
      const participantId = this.getParticipantId(socket)
      if (participantId === null) return

      this.send(socket, { type: 'room', room: getRoomView(room, participantId, onlineIds) })
    })
  }

  private send(socket: WebSocket, message: ServerMessage) {
    socket.send(JSON.stringify(message))
  }
}
