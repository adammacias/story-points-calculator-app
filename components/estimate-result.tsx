import { Estimate, Scale, getAdvice, getPoints, getStep } from '@/lib/estimate'
import { Dictionary } from '@/lib/i18n'

// Um ícone para cada posição da escala.
const STEP_ICONS = ['🛴', '🚲', '🛵', '🚗', '🚛', '🚤', '🚁', '🛩', '🚀']

type EstimateResultProps = {
  estimate: Estimate;
  scale: Scale;
  messages: Dictionary;
};

export const EstimateResult: React.FC<EstimateResultProps> = ({ estimate, scale, messages }) => {
  const step = getStep(estimate)

  const points = getPoints(estimate, scale)

  return (
    <>
      <p key={`icon-${step}`} aria-hidden className="pop-in leading-normal text-7xl sm:text-8xl">
        {STEP_ICONS[step]}
      </p>
      <p key={`points-${points}`} className="fade-in text-4xl font-bold leading-normal sm:text-5xl">
        {messages.points(points)}
      </p>
      {getAdvice(estimate).map((advice) => (
        <p key={advice} className="fade-in max-w-2xl mx-auto text-xl leading-snug sm:text-3xl">
          {messages.advice[advice]}
        </p>
      ))}
    </>
  )
}
