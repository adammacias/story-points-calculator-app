import { Estimate, getStep, isEstimate } from './estimate'
import { ScaleId, isScaleId } from './scale'
import { MAX_TASK_LENGTH } from './share'

export const MAX_NAME_LENGTH = 40

export const MAX_PARTICIPANTS = 30

// Códigos de fechamento da conexão. Sem um deles, a queda foi da rede e vale reconectar.
export const CLOSE_CODES = { gone: 4404, full: 4409, flood: 4429 } as const

// A chave identifica a pessoa quando ela reconecta. Só ela e o servidor a conhecem.
export type Participant = {
  id: number;
  key: string;
  name: string;
  vote: Estimate | null;
};

// A sala como o servidor a guarda. Nunca vai inteira para o navegador.
export type Room = {
  hostKey: string;
  scaleId: ScaleId;
  task: string;
  round: number;
  isRevealed: boolean;
  expiresAt: number;
  nextId: number;
  participants: Participant[];
};

export type RoomOptions = Pick<Room, 'scaleId' | 'task'>;

export type JoinMessage = { type: 'join'; key: string; name: string };

export type RoomAction =
  | { type: 'vote'; vote: Estimate }
  | { type: 'reveal' }
  | { type: 'start'; task: string };

export type ClientMessage = JoinMessage | RoomAction;

export type RoomError = 'invalid' | 'notJoined' | 'notHost' | 'alreadyRevealed' | 'noVotes';

export type ParticipantView = {
  id: number;
  name: string;
  isHost: boolean;
  isOnline: boolean;
  hasVoted: boolean;
  vote: Estimate | null;
};

export type RoomView = {
  ownId: number;
  round: number;
  scaleId: ScaleId;
  task: string;
  isRevealed: boolean;
  expiresAt: number;
  participants: ParticipantView[];
};

export type ServerMessage =
  | { type: 'room'; room: RoomView }
  | { type: 'error'; error: RoomError };

const KEY_PATTERN = /^[\w-]{16,64}$/

const parseTask = (value: unknown) =>
  typeof value === 'string' ? value.trim().slice(0, MAX_TASK_LENGTH) : ''

export const parseRoomOptions = (json: unknown): RoomOptions | null => {
  const { scaleId, task } = (json ?? {}) as Partial<RoomOptions>
  return isScaleId(scaleId) ? { scaleId, task: parseTask(task) } : null
}

export const parseMessage = (data: unknown): ClientMessage | null => {
  let json: unknown

  try {
    json = JSON.parse(String(data))
  } catch {
    return null
  }

  const { type, key, name, vote, task } = (json ?? {}) as Record<string, unknown>

  if (type === 'join') {
    const validName = typeof name === 'string' ? name.trim().slice(0, MAX_NAME_LENGTH) : ''
    return typeof key === 'string' && KEY_PATTERN.test(key) && validName ? { type, key, name: validName } : null
  }

  if (type === 'vote') {
    return isEstimate(vote)
      ? { type, vote: { uncertainty: vote.uncertainty, complexity: vote.complexity } }
      : null
  }

  if (type === 'start') return { type, task: parseTask(task) }

  return type === 'reveal' ? { type } : null
}

export const createRoom = (options: RoomOptions, hostKey: string, expiresAt: number): Room =>
  ({ ...options, hostKey, expiresAt, round: 1, isRevealed: false, nextId: 1, participants: [] })

export const findParticipant = (room: Room, key: string) =>
  room.participants.find((participant) => participant.key === key)

// Quem volta com a mesma chave mantém o voto. Devolve null quando a sala está cheia.
export const joinRoom = (room: Room, { key, name }: JoinMessage): Room | null => {
  if (findParticipant(room, key)) {
    return {
      ...room,
      participants: room.participants.map((participant) =>
        (participant.key === key ? { ...participant, name } : participant)),
    }
  }

  // Quem criou a sala sempre entra, porque só essa pessoa revela os votos.
  if (room.participants.length >= MAX_PARTICIPANTS && key !== room.hostKey) return null

  return {
    ...room,
    nextId: room.nextId + 1,
    participants: [...room.participants, { id: room.nextId, key, name, vote: null }],
  }
}

export const applyAction = (
  room: Room,
  participantId: number,
  action: RoomAction,
  onlineIds: ReadonlySet<number>,
): Room | RoomError => {
  const author = room.participants.find(({ id }) => id === participantId)
  if (!author) return 'notJoined'

  if (action.type === 'vote') {
    if (room.isRevealed) return 'alreadyRevealed'

    return {
      ...room,
      participants: room.participants.map((participant) =>
        (participant === author ? { ...participant, vote: action.vote } : participant)),
    }
  }

  if (author.key !== room.hostKey) return 'notHost'

  if (action.type === 'reveal') {
    return room.participants.some(({ vote }) => vote) ? { ...room, isRevealed: true } : 'noVotes'
  }

  // Uma votação nova começa só com quem ainda está na sala.
  return {
    ...room,
    task: action.task,
    round: room.round + 1,
    isRevealed: false,
    participants: room.participants
      .filter(({ id }) => onlineIds.has(id))
      .map((participant) => ({ ...participant, vote: null })),
  }
}

// O que cada pessoa pode ver: antes da revelação, só o próprio voto.
export const getRoomView = (room: Room, ownId: number, onlineIds: ReadonlySet<number>): RoomView => ({
  ownId,
  round: room.round,
  scaleId: room.scaleId,
  task: room.task,
  isRevealed: room.isRevealed,
  expiresAt: room.expiresAt,
  participants: room.participants.map(({ id, key, name, vote }) => ({
    id,
    name,
    isHost: key === room.hostKey,
    isOnline: onlineIds.has(id),
    hasVoted: vote !== null,
    vote: room.isRevealed || id === ownId ? vote : null,
  })),
})

// Onde os votos se separam. É por aí que a conversa do time começa.
export type Agreement = 'single' | 'same' | 'samePoints' | 'uncertainty' | 'complexity' | 'both';

export type VoteSummary = {
  lowest: Estimate;
  highest: Estimate;
  agreement: Agreement;
};

const getSpread = (values: number[]) => Math.max(...values) - Math.min(...values)

const getAgreement = (votes: Estimate[]): Agreement => {
  if (votes.length === 1) return 'single'

  const uncertainty = getSpread(votes.map((vote) => vote.uncertainty))
  const complexity = getSpread(votes.map((vote) => vote.complexity))

  if (uncertainty === 0 && complexity === 0) return 'same'
  if (getSpread(votes.map(getStep)) === 0) return 'samePoints'
  if (uncertainty === complexity) return 'both'
  return uncertainty > complexity ? 'uncertainty' : 'complexity'
}

export const summarizeVotes = (votes: Estimate[]): VoteSummary | null => {
  if (votes.length === 0) return null

  const sorted = [...votes].sort((first, second) => getStep(first) - getStep(second))
  return { lowest: sorted[0], highest: sorted[sorted.length - 1], agreement: getAgreement(votes) }
}
