"use client";

import { useState } from 'react'

import { Dictionary } from '@/lib/i18n'
import { CustomScaleId, MAX_POINTS, MIN_POINTS, getCustomScaleId, getScale } from '@/lib/scale'

type CustomScaleFieldsProps = {
  scaleId: CustomScaleId;
  messages: Dictionary;
  onChange: (scaleId: CustomScaleId) => void;
};

export const CustomScaleFields: React.FC<CustomScaleFieldsProps> = ({ scaleId, messages, onChange }) => {
  // O rascunho aceita valores incompletos: a escala só muda quando os nove são válidos.
  const [draft, setDraft] = useState(() => getScale(scaleId).map(String))

  const [hasError, setHasError] = useState(false)

  const getDraftId = (values: string[]) => getCustomScaleId(values.map(Number))

  const handleChange = (step: number, value: string) => {
    const newDraft = draft.map((current, index) => (index === step ? value : current))
    setDraft(newDraft)

    const newId = getDraftId(newDraft)
    if (!newId) return

    setHasError(false)
    onChange(newId)
  }

  return (
    <div className="mt-3">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-9">
        {draft.map((value, step) => (
          <input
            key={step}
            type="number"
            inputMode="decimal"
            min={MIN_POINTS}
            max={MAX_POINTS}
            step={0.1}
            aria-label={messages.scaleValue(step + 1, draft.length)}
            className="scale-field"
            value={value}
            onChange={event => handleChange(step, event.target.value)}
            // O aviso espera a pessoa sair do campo, para não aparecer no meio da digitação.
            onBlur={() => setHasError(!getDraftId(draft))}
          />
        ))}
      </div>
      {hasError && <p role="alert" className="mt-2 text-sm font-medium">{messages.scaleError}</p>}
    </div>
  )
}
