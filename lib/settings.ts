import { createBrowserStore } from './browser-store'

export type Settings = {
  showTask: boolean;
  showHistory: boolean;
  showTable: boolean;
};

const DEFAULT_SETTINGS: Settings = { showTask: false, showHistory: false, showTable: true }

export const parseSettings = (json: unknown): Settings => {
  const saved = (json ?? {}) as Partial<Settings>
  const getValue = (key: keyof Settings) =>
    typeof saved[key] === 'boolean' ? saved[key] : DEFAULT_SETTINGS[key]

  return {
    showTask: getValue('showTask'),
    showHistory: getValue('showHistory'),
    showTable: getValue('showTable'),
  }
}

export const settingsStore = createBrowserStore<Settings>('settings', DEFAULT_SETTINGS, parseSettings)
