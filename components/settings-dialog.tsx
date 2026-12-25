"use client";

import { EditOutlined, HistoryOutlined, SettingOutlined, TableOutlined } from '@ant-design/icons'
import { useRef, useState } from 'react'

import { Dialog } from '@/components/dialog'
import { OptionCard } from '@/components/option-card'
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

  const [openCount, setOpenCount] = useState(0)

  const handleOpen = () => {
    setOpenCount(openCount + 1)
    dialogRef.current?.showModal()
  }

  return (
    <>
      <button
        type="button"
        className="toolbar-button"
        aria-label={messages.settings}
        title={messages.settings}
        aria-haspopup="dialog"
        onClick={handleOpen}
      >
        <SettingOutlined aria-hidden />
      </button>

      <Dialog ref={dialogRef} title={messages.settings} closeLabel={messages.close}>
        {/* A chave descarta valores incompletos da última vez que o modal foi aberto. */}
        <ScalePicker key={openCount} scaleId={scaleId} messages={messages} onChange={onChangeScale} />

        <fieldset className="mt-6">
          <legend className="font-medium">{messages.features}</legend>
          <div className="grid gap-2 mt-3 sm:grid-cols-2">
            <OptionCard
              type="checkbox"
              checked={settings.showTask}
              onChange={event => settingsStore.write({ ...settings, showTask: event.target.checked })}
              label={messages.taskTitle}
              icon={<EditOutlined aria-hidden />}
            />
            <OptionCard
              type="checkbox"
              checked={settings.showHistory}
              onChange={event => settingsStore.write({ ...settings, showHistory: event.target.checked })}
              label={messages.history}
              icon={<HistoryOutlined aria-hidden />}
            />
            <OptionCard
              type="checkbox"
              checked={settings.showTable}
              onChange={event => settingsStore.write({ ...settings, showTable: event.target.checked })}
              label={messages.table}
              icon={<TableOutlined aria-hidden />}
            />
          </div>
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{messages.featuresHint}</p>
        </fieldset>
      </Dialog>
    </>
  )
}
