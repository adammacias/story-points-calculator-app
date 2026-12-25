import { describe, expect, it } from 'vitest'

import { DEFAULT_SCALE, MAX_LEVEL } from './estimate'
import { DEFAULT_SCALE_ID, SCALES, SCALE_IDS, isScaleId } from './scale'

describe('escalas prontas', () => {
  it('começa em Fibonacci', () => {
    expect(DEFAULT_SCALE_ID).toBe('fibonacci')
    expect(SCALES.fibonacci).toBe(DEFAULT_SCALE)
  })

  it.each(SCALE_IDS)('%s tem um valor crescente para cada soma de níveis', (id) => {
    const scale = SCALES[id]

    expect(scale).toHaveLength(MAX_LEVEL * 2 + 1)
    scale.slice(1).forEach((points, index) => expect(points).toBeGreaterThan(scale[index]))
  })
})

describe('isScaleId', () => {
  it.each(SCALE_IDS)('aceita %s', (id) => expect(isScaleId(id)).toBe(true))

  it.each(['', 'outra', 'toString', null, [1, 2, 3]])('recusa %s', (value) => {
    expect(isScaleId(value)).toBe(false)
  })
})
