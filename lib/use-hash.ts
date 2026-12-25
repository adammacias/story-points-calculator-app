import { useSyncExternalStore } from 'react'

const subscribe = (listener: () => void) => {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

// O HTML estático não conhece o hash: nele, o valor é null.
export const useHash = () => useSyncExternalStore(subscribe, () => location.hash, () => null)
