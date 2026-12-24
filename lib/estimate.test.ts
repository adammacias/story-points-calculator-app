import { describe, expect, it } from 'vitest'

import { MATRIX, MAX_LEVEL, getAdvice, getPoints, getStatus } from './estimate'

const levels = Array.from({ length: MAX_LEVEL + 1 }, (_, level) => level)

describe('getPoints', () => {
  it.each([
    [0, 0, 1],
    [1, 2, 5],
    [2, 2, 8],
    [3, 1, 8],
    [4, 4, 100],
  ])('incerteza %i e complexidade %i = %i pontos', (uncertainty, complexity, points) => {
    expect(getPoints({ uncertainty, complexity })).toBe(points)
  })

  it('tem uma pontuação para cada combinação de níveis', () => {
    expect(MATRIX).toHaveLength(levels.length)
    MATRIX.forEach((row) => expect(row).toHaveLength(levels.length))
  })

  it('nunca diminui quando a incerteza ou a complexidade aumenta', () => {
    for (const a of levels) {
      for (const b of levels.slice(1)) {
        expect(getPoints({ uncertainty: a, complexity: b }))
          .toBeGreaterThan(getPoints({ uncertainty: a, complexity: b - 1 }))
        expect(getPoints({ uncertainty: b, complexity: a }))
          .toBeGreaterThan(getPoints({ uncertainty: b - 1, complexity: a }))
      }
    }
  })
})

describe('getAdvice', () => {
  it.each([
    ['ok', 2, 2, ['ok']],
    ['só complexidade alta, abaixo de 13 pontos', 0, 3, ['simplify']],
    ['só incerteza alta, abaixo de 13 pontos', 3, 0, ['refine']],
    ['13 pontos com incerteza moderada', 2, 3, ['split']],
    ['13 pontos com incerteza alta', 3, 2, ['refine', 'split']],
    ['incerteza e complexidade altas', 4, 4, ['refine', 'split']],
  ])('%s', (_, uncertainty, complexity, advice) => {
    expect(getAdvice({ uncertainty, complexity })).toEqual(advice)
  })

  it('pede para dividir se, e somente se, a tarefa tem 13 pontos ou mais', () => {
    for (const uncertainty of levels) {
      for (const complexity of levels) {
        const estimate = { uncertainty, complexity }
        expect(getAdvice(estimate).includes('split')).toBe(getPoints(estimate) >= 13)
      }
    }
  })
})

describe('getStatus', () => {
  it.each([
    [2, 2, 'ok'],
    [0, 4, 'warning'],
    [4, 0, 'warning'],
    [2, 3, 'danger'],
  ])('incerteza %i e complexidade %i = %s', (uncertainty, complexity, status) => {
    expect(getStatus({ uncertainty, complexity })).toBe(status)
  })
})
