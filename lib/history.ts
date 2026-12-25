import { createBrowserStore } from './browser-store'
import { Estimate, Scale, isEstimate } from './estimate'
import { isScale } from './scale'

export type HistoryEntry = Estimate & {
  task: string;
  savedAt: number;
  // A escala do momento, para os pontos não mudarem se o time trocar os valores.
  scale: Scale;
};

export const MAX_ENTRIES = 100

const isEntry = (value: unknown): value is HistoryEntry => {
  if (!isEstimate(value)) return false

  const { task, savedAt, scale } = value as Partial<HistoryEntry>
  return typeof task === 'string' && Number.isFinite(savedAt) && isScale(scale)
}

export const parseHistory = (json: unknown): HistoryEntry[] =>
  Array.isArray(json) ? json.filter(isEntry).slice(0, MAX_ENTRIES) : []

// A mais recente vem primeiro. `savedAt` também identifica o item na lista.
export const addEntry = (entries: HistoryEntry[], entry: HistoryEntry) => {
  const savedAt = Math.max(entry.savedAt, (entries[0]?.savedAt ?? 0) + 1)
  return [{ ...entry, savedAt }, ...entries].slice(0, MAX_ENTRIES)
}

export const removeEntry = (entries: HistoryEntry[], savedAt: number) =>
  entries.filter((entry) => entry.savedAt !== savedAt)

export const historyStore = createBrowserStore<HistoryEntry[]>('history', [], parseHistory)
