"use client";

import { OptionCard } from '@/components/option-card'
import { Dictionary } from '@/lib/i18n'
import { SCALES, SCALE_IDS, ScaleId } from '@/lib/scale'

type ScalePickerProps = {
  scaleId: ScaleId;
  messages: Dictionary;
  onChange: (scaleId: ScaleId) => void;
};

export const ScalePicker: React.FC<ScalePickerProps> = ({ scaleId, messages, onChange }) => (
  <fieldset className="mt-4">
    <legend className="font-medium">{messages.scale}</legend>

    <div className="grid gap-2 mt-3 sm:grid-cols-2">
      {SCALE_IDS.map((id) => (
        <OptionCard
          key={id}
          type="radio"
          name="scale"
          value={id}
          checked={id === scaleId}
          onChange={() => onChange(id)}
          label={messages.scaleNames[id]}
          description={SCALES[id].map((points) => points.toLocaleString(messages.htmlLang)).join(' · ')}
        />
      ))}
    </div>

    <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{messages.scaleHint}</p>
  </fieldset>
)
