"use client";

import { CloseOutlined, SettingOutlined } from '@ant-design/icons'
import { useRef } from 'react'

import { ScalePicker } from '@/components/scale-picker'
import { useBrowserStore } from '@/lib/browser-store'
import { Dictionary } from '@/lib/i18n'
import { ScaleId } from '@/lib/scale'
import { settingsStore } from '@/lib/settings'

type SettingsDialogProps = {
  scaleId: ScaleId;
  messages: Dictionary;
  onChangeScale: (scaleId: ScaleId) => void;
};

export const SettingsDialog: React.FC<SettingsDialogProps> = ({ scaleId, messages, onChangeScale }) => {
  const dialogRef = useRef<HTMLDialogElement>(null)

  const settings = useBrowserStore(settingsStore)

  // O conteúdo cobre todo o modal, então um clique no próprio <dialog> foi no fundo.
  const handleBackdropClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) event.currentTarget.close()
  }

  return (
    <>
      <button
        type="button"
        className="toolbar-button"
        aria-label={messages.settings}
        title={messages.settings}
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
      >
        <SettingOutlined aria-hidden />
      </button>

      <dialog
        ref={dialogRef}
        className="settings-dialog"
        aria-labelledby="settings-title"
        onClick={handleBackdropClick}
      >
        <div className="p-6">
          <div className="flex items-center justify-between">
            <h2 id="settings-title" className="text-xl font-bold">{messages.settings}</h2>
            <button
              type="button"
              className="toolbar-button"
              aria-label={messages.close}
              title={messages.close}
              onClick={() => dialogRef.current?.close()}
            >
              <CloseOutlined aria-hidden />
            </button>
          </div>

          <ScalePicker scaleId={scaleId} messages={messages} onChange={onChangeScale} />

          <fieldset className="mt-6">
            <legend className="font-medium">{messages.show}</legend>
            <div className="grid gap-2 mt-3 sm:grid-cols-2">
              <label className="option">
                <input
                  type="checkbox"
                  checked={settings.showTask}
                  onChange={event => settingsStore.write({ ...settings, showTask: event.target.checked })}
                />
                <span className="font-medium">{messages.taskName}</span>
              </label>
              <label className="option">
                <input
                  type="checkbox"
                  checked={settings.showHistory}
                  onChange={event => settingsStore.write({ ...settings, showHistory: event.target.checked })}
                />
                <span className="font-medium">{messages.history}</span>
              </label>
            </div>
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{messages.showHint}</p>
          </fieldset>
        </div>
      </dialog>
    </>
  )
}
