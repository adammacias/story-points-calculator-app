import { describe, expect, it } from 'vitest'

import { parseSettings } from './settings'

describe('parseSettings', () => {
  it('respeita o que a pessoa escolheu', () => {
    const settings = { showTask: true, showHistory: false, showTable: false }
    expect(parseSettings(settings)).toEqual(settings)
  })

  it('usa o padrão no que ainda não existia quando os ajustes foram salvos', () => {
    expect(parseSettings({ showHistory: true })).toEqual({ showTask: false, showHistory: true, showTable: true })
  })

  it.each([null, 'x', [], {}, { showTask: 1 }])('começa só com a tabela no valor inválido %j', (json) => {
    expect(parseSettings(json)).toEqual({ showTask: false, showHistory: false, showTable: true })
  })
})
