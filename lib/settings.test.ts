import { describe, expect, it } from 'vitest'

import { parseSettings } from './settings'

describe('parseSettings', () => {
  it('respeita o que foi desligado', () => {
    const settings = { showTask: false, showHistory: true, showTable: false }
    expect(parseSettings(settings)).toEqual(settings)
  })

  it('liga o que ainda não existia quando os ajustes foram salvos', () => {
    expect(parseSettings({ showHistory: false })).toEqual({ showTask: true, showHistory: false, showTable: true })
  })

  it.each([null, 'x', [], {}, { showTask: 0 }])('mantém tudo ligado com o valor inválido %j', (json) => {
    expect(parseSettings(json)).toEqual({ showTask: true, showHistory: true, showTable: true })
  })
})
