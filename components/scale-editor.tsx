"use client";

import { useState } from 'react'

import { DEFAULT_SCALE, Scale } from '@/lib/estimate'
import { Dictionary } from '@/lib/i18n'
import { MAX_POINTS, MIN_POINTS, isScale } from '@/lib/scale'

type ScaleEditorProps = {
  scale: Scale;
  messages: Dictionary;
  onSave: (scale: Scale) => void;
};

export const ScaleEditor: React.FC<ScaleEditorProps> = ({ scale, messages, onSave }) => {
  const [feedback, setFeedback] = useState<'saved' | 'error' | null>(null)

  const handleSubmit = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = new FormData(event.currentTarget).getAll('points').map(Number)

    if (!isScale(values)) {
      setFeedback('error')
      return
    }

    onSave(values)
    setFeedback('saved')
  }

  const handleReset = () => {
    onSave(DEFAULT_SCALE)
    setFeedback('saved')
  }

  return (
    <details className="mt-4">
      <summary className="mx-auto cursor-pointer w-fit">{messages.scaleEdit}</summary>

      <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{messages.scaleHint}</p>

      {/* A chave recria os campos quando a escala muda por fora do formulário. */}
      <form
        key={scale.join()}
        className="mt-4"
        onSubmit={handleSubmit}
        onReset={handleReset}
        onChange={() => setFeedback(null)}
      >
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {scale.map((points, step) => (
            <input
              key={step}
              type="number"
              name="points"
              required
              min={MIN_POINTS}
              max={MAX_POINTS}
              step={0.1}
              aria-label={messages.scaleValue(step + 1, scale.length)}
              className="text-center field"
              defaultValue={points}
            />
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-3 mt-4">
          <button type="reset" className="button">{messages.scaleReset}</button>
          <button type="submit" className="button">{messages.scaleSave}</button>
        </div>
      </form>

      <p role="status" className="mt-3 text-sm min-h-5">
        {feedback === 'saved' && messages.scaleSaved}
        {feedback === 'error' && messages.scaleError}
      </p>
    </details>
  )
}
