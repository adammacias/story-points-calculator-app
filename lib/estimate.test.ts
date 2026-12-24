import { describe, expect, it } from 'vitest'

import { MATRIX, MAX_LEVEL, getPoints, getStatus } from './estimate'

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

describe('getStatus', () => {
  it('aprova tarefas com níveis até moderado', () => {
    expect(getStatus({ uncertainty: 2, complexity: 2 })).toBe('ok')
  })

  it('sinaliza incerteza alta', () => {
    expect(getStatus({ uncertainty: 3, complexity: 0 })).toBe('uncertaintyHigh')
  })

  it('sinaliza complexidade alta', () => {
    expect(getStatus({ uncertainty: 0, complexity: 3 })).toBe('complexityHigh')
  })
})
