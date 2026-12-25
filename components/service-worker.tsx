"use client";

import { useEffect } from 'react'

// Só em produção: no desenvolvimento, o cache esconderia as mudanças no código.
export const ServiceWorker: React.FC = () => {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return

    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {
      // Sem o service worker, o app continua funcionando com internet.
    })
  }, [])

  return null
}
