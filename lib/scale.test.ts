import { describe, expect, it } from 'vitest'

import { DEFAULT_SCALE, MAX_LEVEL } from './estimate'
import { DEFAULT_SCALE_ID, PRESETS, PRESET_IDS, getCustomScaleId, getScale, isScaleId } from './scale'

describe('escalas prontas', () => {
  it('começa em Fibonacci', () => {
    expect(DEFAULT_SCALE_ID).toBe('fibonacci')
    expect(PRESETS.fibonacci).toBe(DEFAULT_SCALE)
  })

  it.each(PRESET_IDS)('%s tem um valor crescente para cada soma de níveis', (id) => {
    const scale = PRESETS[id]

    expect(scale).toHaveLength(MAX_LEVEL * 2 + 1)
    scale.slice(1).forEach((points, index) => expect(points).toBeGreaterThan(scale[index]))
  })
})

describe('escala personalizada', () => {
  it.each([
    ['meio ponto', [0.5, 1, 2, 3, 5, 8, 13, 20, 40]],
    ['valores repetidos', [1, 2, 3, 5, 8, 13, 21, 21, 21]],
  ])('aceita %s e volta aos mesmos valores', (_, scale) => {
    const id = getCustomScaleId(scale)

    expect(id).toBe(scale.join('-'))
    expect(isScaleId(id)).toBe(true)
    expect(id && getScale(id)).toEqual(scale)
  })

  it.each([
    ['ordem decrescente', [1, 2, 3, 5, 8, 13, 40, 20, 100]],
    ['menos valores', [1, 2, 3]],
    ['zero', [0, 2, 3, 5, 8, 13, 20, 40, 100]],
    ['valor alto demais', [1, 2, 3, 5, 8, 13, 20, 40, 1000]],
    ['duas casas decimais', [0.25, 2, 3, 5, 8, 13, 20, 40, 100]],
    ['valor inválido', [NaN, 2, 3, 5, 8, 13, 20, 40, 100]],
  ])('recusa %s', (_, scale) => expect(getCustomScaleId(scale)).toBeNull())
})

describe('isScaleId', () => {
  it.each(PRESET_IDS)('aceita %s', (id) => expect(isScaleId(id)).toBe(true))

  it.each(['', 'outra', 'toString', '1-2', '01-2-3-5-8-13-21-34-55', '1-2-3-5-8-13-21--34', null, [1, 2, 3]])(
    'recusa %s',
    (value) => expect(isScaleId(value)).toBe(false),
  )
})
