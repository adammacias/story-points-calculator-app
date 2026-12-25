"use client";

import { CustomScaleFields } from '@/components/custom-scale-fields'
import { OptionCard } from '@/components/option-card'
import { Dictionary } from '@/lib/i18n'
import { PRESETS, PRESET_IDS, ScaleId, isCustomScaleId } from '@/lib/scale'
import { customScaleStore } from '@/lib/scale-store'

type ScalePickerProps = {
  scaleId: ScaleId;
  messages: Dictionary;
  onChange: (scaleId: ScaleId) => void;
};

export const ScalePicker: React.FC<ScalePickerProps> = ({ scaleId, messages, onChange }) => (
  <fieldset>
    <legend className="font-medium">{messages.scale}</legend>

    <div className="grid gap-2 mt-3 sm:grid-cols-2">
      {PRESET_IDS.map((id) => (
        <OptionCard
          key={id}
          type="radio"
          name="scale"
          value={id}
          checked={id === scaleId}
          onChange={() => onChange(id)}
          label={messages.scaleNames[id]}
          description={PRESETS[id].map((points) => points.toLocaleString(messages.htmlLang)).join(' · ')}
        />
      ))}
      <OptionCard
        type="radio"
        name="scale"
        value="custom"
        checked={isCustomScaleId(scaleId)}
        onChange={() => onChange(customScaleStore.read())}
        label={messages.customScale}
        description={messages.customScaleHint}
      />
    </div>

    {isCustomScaleId(scaleId) && (
      <CustomScaleFields scaleId={scaleId} messages={messages} onChange={onChange} />
    )}

    <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{messages.scaleHint}</p>
  </fieldset>
)
