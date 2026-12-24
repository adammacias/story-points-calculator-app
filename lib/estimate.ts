export const MAX_LEVEL = 4

export type Estimate = {
  uncertainty: number;
  complexity: number;
};

export type Status = 'ok' | 'uncertaintyHigh' | 'complexityHigh';

const HIGH_LEVEL = 3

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

export const getStatus = ({ uncertainty, complexity }: Estimate): Status => {
  if (complexity >= HIGH_LEVEL) return 'complexityHigh'
  if (uncertainty >= HIGH_LEVEL) return 'uncertaintyHigh'
  return 'ok'
}
