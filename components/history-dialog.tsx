"use client";

import { DeleteOutlined, HistoryOutlined } from '@ant-design/icons'
import { useRef } from 'react'

import { Dialog } from '@/components/dialog'
import { useBrowserStore } from '@/lib/browser-store'
import { getPoints } from '@/lib/estimate'
import { HistoryEntry, historyStore, removeEntry } from '@/lib/history'
import { Dictionary } from '@/lib/i18n'
import { getScale } from '@/lib/scale'

type HistoryDialogProps = {
  messages: Dictionary;
  onOpen: (entry: HistoryEntry) => void;
};

export const HistoryDialog: React.FC<HistoryDialogProps> = ({ messages, onOpen }) => {
  const dialogRef = useRef<HTMLDialogElement>(null)

  const entries = useBrowserStore(historyStore)

  const getTitle = ({ task }: HistoryEntry) => task || messages.untitledTask

  const formatDate = (savedAt: number) =>
    new Date(savedAt).toLocaleDateString(messages.htmlLang, { day: '2-digit', month: 'short', year: 'numeric' })

  const handleOpen = (entry: HistoryEntry) => {
    dialogRef.current?.close()
    onOpen(entry)
  }

  return (
    <>
      <button type="button" className="button" aria-haspopup="dialog" onClick={() => dialogRef.current?.showModal()}>
        <HistoryOutlined aria-hidden />
        {messages.history} ({entries.length})
      </button>

      <Dialog ref={dialogRef} title={messages.history} closeLabel={messages.close}>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {entries.length > 0 ? messages.historyHint : messages.historyEmpty}
        </p>

        {entries.length > 0 && (
          <ul className="mt-4 border-t border-gray-200 dark:border-gray-700">
            {entries.map((entry) => (
              <li
                key={entry.savedAt}
                className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-700"
              >
                <button type="button" className="history-entry" onClick={() => handleOpen(entry)}>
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
                  <strong className="shrink-0">{messages.points(getPoints(entry, getScale(entry.scaleId)))}</strong>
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
      </Dialog>
    </>
  )
}
