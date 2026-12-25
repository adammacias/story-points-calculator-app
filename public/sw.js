// Faz o app abrir sem internet. Com internet, a página vem sempre da rede,
// então uma versão nova aparece já na primeira abertura.

const CACHE = 'calculator'
const PAGES = ['/', '/pt-br/', '/room/', '/pt-br/room/']
const ASSETS_PATH = '/_next/static/'
const NETWORK_TIMEOUT_MS = 4000

const findAssets = (html) => html.match(/\/_next\/static\/[^"'\\\s<>)]+/g) ?? []

const findCached = async (key) => (await caches.open(CACHE)).match(key, { ignoreVary: true })

// Guarda as páginas e os arquivos que elas usam. As páginas entram por último,
// para nunca ficar salva uma página sem os arquivos dela.
const updateCache = async () => {
  const cache = await caches.open(CACHE)
  const responses = await Promise.all(PAGES.map((page) => fetch(page, { cache: 'no-cache' })))
  if (responses.some((response) => !response.ok)) throw new Error('Page unavailable')

  const html = await Promise.all(responses.map((response) => response.clone().text()))
  const assets = new Set(html.flatMap(findAssets).map((asset) => new URL(asset, location.origin).href))
  const saved = (await cache.keys()).map((request) => request.url)

  await cache.addAll([...assets].filter((asset) => !saved.includes(asset)))
  await Promise.all(PAGES.map((page, index) => cache.put(page, responses[index])))

  const unused = saved.filter((url) => new URL(url).pathname.startsWith(ASSETS_PATH) && !assets.has(url))
  await Promise.all(unused.map((url) => cache.delete(url)))
}

const openPage = async (event, pathname) => {
  const network = fetch(event.request)
  event.waitUntil(network.then(updateCache).catch(() => {}))

  const cached = await findCached(pathname)
  if (!cached) return network

  // Em uma conexão ruim, a versão salva entra no lugar da espera.
  const timeout = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT_MS, cached))
  return Promise.race([network, timeout]).catch(() => cached)
}

const openAsset = async (request) => (await findCached(request)) ?? fetch(request)

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(updateCache())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const { origin, pathname } = new URL(request.url)
  if (request.method !== 'GET' || origin !== location.origin) return

  if (request.mode === 'navigate' && PAGES.includes(pathname)) {
    event.respondWith(openPage(event, pathname))
  } else if (pathname.startsWith(ASSETS_PATH)) {
    event.respondWith(openAsset(request))
  }
})
