"use client";

import { DeleteOutlined } from '@ant-design/icons'

import { useBrowserStore } from '@/lib/browser-store'
import { getPoints } from '@/lib/estimate'
import { HistoryEntry, historyStore, removeEntry } from '@/lib/history'
import { Dictionary } from '@/lib/i18n'
import { SCALES } from '@/lib/scale'

type HistoryListProps = {
  messages: Dictionary;
  onOpen: (entry: HistoryEntry) => void;
};

export const HistoryList: React.FC<HistoryListProps> = ({ messages, onOpen }) => {
  const entries = useBrowserStore(historyStore)

  const getTitle = ({ task }: HistoryEntry) => task || messages.untitledTask

  const formatDate = (savedAt: number) =>
    new Date(savedAt).toLocaleDateString(messages.htmlLang, { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <section aria-labelledby="history-title" className="min-w-0 text-left">
      <h2 id="history-title" className="text-lg font-medium text-center">{messages.history}</h2>
      <p className="mt-1 text-sm text-center text-gray-600 dark:text-gray-400">
        {entries.length > 0 ? messages.historyHint : messages.historyEmpty}
      </p>

      {entries.length > 0 && (
        <ul className="mt-4 border-t border-gray-200 dark:border-gray-700">
          {entries.map((entry) => (
            <li
              key={entry.savedAt}
              className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-700"
            >
              <button type="button" className="history-entry" onClick={() => onOpen(entry)}>
                <span className="min-w-0">
                  <span className="block font-medium wrap-anywhere">{getTitle(entry)}</span>
                  <span className="block text-sm text-gray-600 dark:text-gray-400">
                    {messages.uncertainty}: {messages.levels[entry.uncertainty]}
                    {' · '}
                    {messages.complexity}: {messages.levels[entry.complexity]}
                    {' · '}
                    {formatDate(entry.savedAt)}
                  </span>
                </span>
                <strong className="shrink-0">{messages.points(getPoints(entry, SCALES[entry.scaleId]))}</strong>
              </button>
              <button
                type="button"
                className="toolbar-button"
                aria-label={messages.removeFromHistory(getTitle(entry))}
                title={messages.removeFromHistory(getTitle(entry))}
                onClick={() => historyStore.write(removeEntry(historyStore.read(), entry.savedAt))}
              >
                <DeleteOutlined aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
