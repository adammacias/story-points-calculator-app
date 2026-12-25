"use client";

import { Dictionary } from '@/lib/i18n'
import { SCALES, SCALE_IDS, ScaleId } from '@/lib/scale'

type ScalePickerProps = {
  scaleId: ScaleId;
  messages: Dictionary;
  onChange: (scaleId: ScaleId) => void;
};

export const ScalePicker: React.FC<ScalePickerProps> = ({ scaleId, messages, onChange }) => (
  <fieldset className="mt-6 text-left">
    <legend className="mx-auto font-medium">{messages.scale}</legend>

    <div className="grid gap-2 mt-3 sm:grid-cols-2">
      {SCALE_IDS.map((id) => (
        <label key={id} className="scale-option">
          <input
            type="radio"
            name="scale"
            value={id}
            checked={id === scaleId}
            onChange={() => onChange(id)}
          />
          <span className="min-w-0">
            <span className="block font-medium">{messages.scaleNames[id]}</span>
            <span className="block text-sm text-gray-600 dark:text-gray-400">
              {SCALES[id].map((points) => points.toLocaleString(messages.htmlLang)).join(' · ')}
            </span>
          </span>
        </label>
      ))}
    </div>

    <p className="mt-3 text-sm text-center text-gray-600 dark:text-gray-400">{messages.scaleHint}</p>
  </fieldset>
)
