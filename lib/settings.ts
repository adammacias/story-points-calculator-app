import { createBrowserStore } from './browser-store'

export type Settings = {
  showTask: boolean;
  showHistory: boolean;
  showTable: boolean;
};

const DEFAULT_SETTINGS: Settings = { showTask: true, showHistory: true, showTable: true }

// Só um `false` salvo desliga: qualquer outro valor mantém o padrão.
export const parseSettings = (json: unknown): Settings => {
  const saved = (json ?? {}) as Partial<Settings>
  return {
    showTask: saved.showTask !== false,
    showHistory: saved.showHistory !== false,
    showTable: saved.showTable !== false,
  }
}

export const settingsStore = createBrowserStore<Settings>('settings', DEFAULT_SETTINGS, parseSettings)
