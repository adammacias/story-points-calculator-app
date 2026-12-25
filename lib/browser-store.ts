import { useSyncExternalStore } from 'react'

export type BrowserStore<T> = {
  empty: T;
  read: () => T;
  write: (value: T) => void;
  subscribe: (listener: () => void) => () => void;
};

// Guarda um valor no localStorage e avisa a tela, inclusive em outras abas.
// `parse` recebe o JSON salvo, que pode ter sido editado ou vir de outra versão.
export const createBrowserStore = <T>(key: string, empty: T, parse: (json: unknown) => T): BrowserStore<T> => {
  const listeners = new Set<() => void>()
  let raw: string | null = null
  let value = empty
  let isBlocked = false

  const read = () => {
    if (isBlocked) return value

    try {
      const saved = localStorage.getItem(key)
      if (saved === raw) return value

      raw = saved
      value = saved === null ? empty : parse(JSON.parse(saved))
    } catch {
      value = empty
    }

    return value
  }

  const write = (next: T) => {
    try {
      const saved = JSON.stringify(next)
      localStorage.setItem(key, saved)
      raw = saved
      isBlocked = false
    } catch {
      // Sem acesso ao localStorage, o valor vale só para esta visita.
      isBlocked = true
    }

    value = next
    listeners.forEach((listener) => listener())
  }

  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    window.addEventListener('storage', listener)

    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', listener)
    }
  }

  return { empty, read, write, subscribe }
}

export const useBrowserStore = <T>({ subscribe, read, empty }: BrowserStore<T>) =>
  useSyncExternalStore(subscribe, read, () => empty)
