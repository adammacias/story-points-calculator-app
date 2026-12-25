import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

// Falso no HTML estático e na hidratação, verdadeiro logo depois.
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false)
