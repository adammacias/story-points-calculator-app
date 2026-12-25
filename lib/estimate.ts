export const MAX_LEVEL = 4

export type Estimate = {
  uncertainty: number;
  complexity: number;
};

export type Scale = readonly number[];

export type Status = 'ok' | 'warning' | 'danger';

export type Advice = 'ok' | 'simplify' | 'refine' | 'split';

const HIGH_LEVEL = 3

// Posição do 13 na escala padrão. Vale a posição, e não o número,
// para a sugestão continuar igual quando o time muda os valores.
const SPLIT_FROM_STEP = 5

const isLevel = (value: unknown) =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) <= MAX_LEVEL

export const isEstimate = (value: unknown): value is Estimate => {
  if (typeof value !== 'object' || value === null) return false

  const { uncertainty, complexity } = value as Partial<Estimate>
  return isLevel(uncertainty) && isLevel(complexity)
}

// Cada nível a mais, de incerteza ou de complexidade, avança uma posição.
export const DEFAULT_SCALE: Scale = [1, 2, 3, 5, 8, 13, 20, 40, 100]

export const getStep = ({ uncertainty, complexity }: Estimate) => uncertainty + complexity

export const getPoints = (estimate: Estimate, scale: Scale) => scale[getStep(estimate)]

// Linhas: incerteza. Colunas: complexidade.
export const getMatrix = (scale: Scale) => {
  const levels = Array.from({ length: MAX_LEVEL + 1 }, (_, level) => level)

  return levels.map((uncertainty) =>
    levels.map((complexity) => getPoints({ uncertainty, complexity }, scale)))
}

// Refinar vem antes de dividir: não dá para dividir bem o que ainda não está claro.
export const getAdvice = (estimate: Estimate): Advice[] => {
  const advice: Advice[] = []

  if (estimate.uncertainty >= HIGH_LEVEL) advice.push('refine')

  if (getStep(estimate) >= SPLIT_FROM_STEP) {
    advice.push('split')
  } else if (estimate.complexity >= HIGH_LEVEL) {
    advice.push('simplify')
  }

  return advice.length > 0 ? advice : ['ok']
}

export const getStatus = (estimate: Estimate): Status => {
  const advice = getAdvice(estimate)

  if (advice.includes('split')) return 'danger'
  return advice.includes('ok') ? 'ok' : 'warning'
}
