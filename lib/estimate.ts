export const MAX_LEVEL = 4

export type Estimate = {
  uncertainty: number;
  complexity: number;
};

export type Status = 'ok' | 'warning' | 'danger';

export type Advice = 'ok' | 'simplify' | 'refine' | 'split';

const HIGH_LEVEL = 3

const SPLIT_FROM_POINTS = 13

const isLevel = (value: unknown) =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) <= MAX_LEVEL

export const isEstimate = (value: unknown): value is Estimate => {
  if (typeof value !== 'object' || value === null) return false

  const { uncertainty, complexity } = value as Partial<Estimate>
  return isLevel(uncertainty) && isLevel(complexity)
}

// Linhas: incerteza. Colunas: complexidade.
export const MATRIX = [
  [1, 2, 3, 5, 8],
  [2, 3, 5, 8, 13],
  [3, 5, 8, 13, 20],
  [5, 8, 13, 20, 40],
  [8, 13, 20, 40, 100],
]

export const getPoints = ({ uncertainty, complexity }: Estimate) =>
  MATRIX[uncertainty][complexity]

// Refinar vem antes de dividir: não dá para dividir bem o que ainda não está claro.
export const getAdvice = (estimate: Estimate): Advice[] => {
  const advice: Advice[] = []

  if (estimate.uncertainty >= HIGH_LEVEL) advice.push('refine')

  if (getPoints(estimate) >= SPLIT_FROM_POINTS) {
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
