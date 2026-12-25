import { parseRoomOptions } from '../../lib/room'

export { VotingRoom } from './voting-room'

const ROOM_PATH = /^\/rooms\/([\da-f]{32})$/

const createId = () => crypto.randomUUID().replaceAll('-', '')

const isAllowedOrigin = (origin: string, allowedOrigins: string[]) =>
  allowedOrigins.some((allowed) => {
    const [start, end] = allowed.split('*')
    if (end === undefined) return origin === allowed

    const middle = origin.slice(start.length, -end.length)
    return origin === `${start}${middle}${end}` && /^[\w-]+$/.test(middle)
  })

const getCorsHeaders = (origin: string) => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
  Vary: 'Origin',
})

const createRoom = async (request: Request, env: Cloudflare.Env, ip: string) => {
  const { success } = await env.CREATE_LIMITER.limit({ key: ip })
  if (!success) return new Response(null, { status: 429 })

  const options = parseRoomOptions(await request.json().catch(() => null))
  if (!options) return new Response(null, { status: 400 })

  const roomId = createId()
  const hostKey = createId()
  await env.ROOMS.getByName(roomId).create(options, hostKey)

  return Response.json({ roomId, hostKey }, { status: 201 })
}

const connect = async (request: Request, env: Cloudflare.Env, ip: string, roomId: string) => {
  if (request.headers.get('Upgrade') !== 'websocket') return new Response(null, { status: 426 })

  const { success } = await env.CONNECT_LIMITER.limit({ key: ip })
  if (!success) return new Response(null, { status: 429 })

  return env.ROOMS.getByName(roomId).fetch(request)
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') ?? ''
    if (!isAllowedOrigin(origin, env.ALLOWED_ORIGINS)) return new Response(null, { status: 403 })

    const { pathname } = new URL(request.url)
    const ip = request.headers.get('CF-Connecting-IP') ?? ''
    const roomId = pathname.match(ROOM_PATH)?.[1]

    if (roomId) return connect(request, env, ip, roomId)
    if (pathname !== '/rooms') return new Response(null, { status: 404 })
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: getCorsHeaders(origin) })
    if (request.method !== 'POST') return new Response(null, { status: 405 })

    const response = await createRoom(request, env, ip)
    return new Response(response.body, {
      status: response.status,
      headers: { ...Object.fromEntries(response.headers), ...getCorsHeaders(origin) },
    })
  },
} satisfies ExportedHandler<Cloudflare.Env>
