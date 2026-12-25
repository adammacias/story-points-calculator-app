import { LevelSlider } from '@/components/level-slider'
import { Estimate } from '@/lib/estimate'
import { Dictionary } from '@/lib/i18n'

const FIELDS = ['uncertainty', 'complexity'] as const

type LevelFieldsProps = {
  estimate: Estimate;
  messages: Dictionary;
  onChange: (changes: Partial<Estimate>) => void;
};

export const LevelFields: React.FC<LevelFieldsProps> = ({ estimate, messages, onChange }) => FIELDS.map((field) => {
  const level = estimate[field]

  return (
    <div key={field}>
      <p className="mb-4 text-2xl">
        {messages[field]}: <strong key={level} className="inline-block fade-in">{messages.levels[level]}</strong>
      </p>
      <LevelSlider
        label={messages[field]}
        decreaseLabel={messages.decrease[field]}
        increaseLabel={messages.increase[field]}
        value={level}
        describe={value => `${messages.levels[value]}. ${messages.levelExamples[field][value]}`}
        onChange={value => onChange({ [field]: value })}
      />
      <p key={`example-${level}`} className="mt-4 text-base text-gray-600 fade-in dark:text-gray-400 min-h-12 lg:min-h-6">
        {messages.levelExamples[field][level]}
      </p>
    </div>
  )
})
