import { describe, expect, it } from 'vitest'

import { parseSettings } from './settings'

describe('parseSettings', () => {
  it('respeita o que foi desligado', () => {
    expect(parseSettings({ showTask: false, showHistory: true })).toEqual({ showTask: false, showHistory: true })
    expect(parseSettings({ showHistory: false })).toEqual({ showTask: true, showHistory: false })
  })

  it.each([null, 'x', [], {}, { showTask: 0 }])('mantém tudo ligado com o valor inválido %j', (json) => {
    expect(parseSettings(json)).toEqual({ showTask: true, showHistory: true })
  })
})
