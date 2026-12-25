import { createBrowserStore } from './browser-store'
import { Estimate, isEstimate } from './estimate'

export type HistoryEntry = Estimate & {
  task: string;
  savedAt: number;
};

export const MAX_ENTRIES = 100

const isEntry = (value: unknown): value is HistoryEntry => {
  if (!isEstimate(value)) return false

  const { task, savedAt } = value as Partial<HistoryEntry>
  return typeof task === 'string' && Number.isFinite(savedAt)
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
