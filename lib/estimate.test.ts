import { describe, expect, it } from 'vitest'

import { DEFAULT_SCALE, Estimate, MAX_LEVEL, getAdvice, getMatrix, getPoints as getScalePoints, getStatus } from './estimate'

const levels = Array.from({ length: MAX_LEVEL + 1 }, (_, level) => level)

const getPoints = (estimate: Estimate) => getScalePoints(estimate, DEFAULT_SCALE)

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

  it('mantém a tabela que os times já usam', () => {
    expect(getMatrix(DEFAULT_SCALE)).toEqual([
      [1, 2, 3, 5, 8],
      [2, 3, 5, 8, 13],
      [3, 5, 8, 13, 20],
      [5, 8, 13, 20, 40],
      [8, 13, 20, 40, 100],
    ])
  })

  it('usa os valores da escala do time', () => {
    const scale = [0.5, 1, 2, 3, 5, 8, 13, 21, 34]

    expect(getScalePoints({ uncertainty: 0, complexity: 0 }, scale)).toBe(0.5)
    expect(getScalePoints({ uncertainty: 4, complexity: 4 }, scale)).toBe(34)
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
