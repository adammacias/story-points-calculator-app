import Script from 'next/script'

// O token é público e vale para todos os subdomínios de macias.dev.
// `spa: false` porque o hash muda a cada ajuste, e cada mudança contaria como uma visita.
const BEACON = JSON.stringify({ token: '9171316680bf4670a0c85e1d6da15c0b', spa: false })

export const WebAnalytics: React.FC = () => {
  if (process.env.NODE_ENV !== 'production') return null

  return (
    <Script
      type="module"
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={BEACON}
    />
  )
}
