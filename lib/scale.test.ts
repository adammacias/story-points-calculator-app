import { describe, expect, it } from 'vitest'

import { DEFAULT_SCALE } from './estimate'
import { isSameScale, isScale } from './scale'

describe('isScale', () => {
  it.each([
    ['a escala padrão', [...DEFAULT_SCALE]],
    ['meio ponto', [0.5, 1, 2, 3, 5, 8, 13, 20, 40]],
    ['valores repetidos', [1, 2, 3, 5, 8, 13, 21, 21, 21]],
  ])('aceita %s', (_, scale) => expect(isScale(scale)).toBe(true))

  it.each([
    ['ordem decrescente', [1, 2, 3, 5, 8, 13, 40, 20, 100]],
    ['menos valores', [1, 2, 3]],
    ['zero', [0, 2, 3, 5, 8, 13, 20, 40, 100]],
    ['valor alto demais', [1, 2, 3, 5, 8, 13, 20, 40, 1000]],
    ['texto', [1, 2, 3, 5, 8, 13, 20, 40, '100']],
    ['valor vazio', [NaN, 2, 3, 5, 8, 13, 20, 40, 100]],
    ['nada', null],
  ])('recusa %s', (_, scale) => expect(isScale(scale)).toBe(false))
})

describe('isSameScale', () => {
  it('compara os valores', () => {
    expect(isSameScale(DEFAULT_SCALE, [...DEFAULT_SCALE])).toBe(true)
    expect(isSameScale(DEFAULT_SCALE, [1, 2, 3, 5, 8, 13, 21, 40, 100])).toBe(false)
  })
})
