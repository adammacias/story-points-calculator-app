import { describe, expect, it } from 'vitest'

import { HistoryEntry, MAX_ENTRIES, addEntry, parseHistory, removeEntry } from './history'
import { DEFAULT_SCALE_ID } from './scale'

const entry = (savedAt: number, task = 'Login'): HistoryEntry =>
  ({ task, savedAt, uncertainty: 1, complexity: 2, scaleId: DEFAULT_SCALE_ID })

describe('histórico', () => {
  it('põe a estimativa mais recente primeiro', () => {
    expect(addEntry([entry(1)], entry(2, 'Busca')).map(({ task }) => task)).toEqual(['Busca', 'Login'])
  })

  it('não repete o identificador de estimativas salvas no mesmo instante', () => {
    expect(addEntry([entry(5)], entry(5)).map(({ savedAt }) => savedAt)).toEqual([6, 5])
  })

  it('descarta as mais antigas ao passar do limite', () => {
    const full = Array.from({ length: MAX_ENTRIES }, (_, index) => entry(MAX_ENTRIES - index))
    const entries = addEntry(full, entry(1000))

    expect(entries).toHaveLength(MAX_ENTRIES)
    expect(entries[0].savedAt).toBe(1000)
    expect(entries.at(-1)?.savedAt).toBe(2)
  })

  it('remove só a estimativa escolhida', () => {
    expect(removeEntry([entry(2), entry(1)], 2)).toEqual([entry(1)])
  })

  it('ignora o que não for uma estimativa válida', () => {
    const invalid = [null, 'x', {}, { ...entry(1), uncertainty: 9 }, { ...entry(1), task: 1 }, { ...entry(1), scaleId: 'outra' }]

    expect(parseHistory([...invalid, entry(1)])).toEqual([entry(1)])
    expect(parseHistory({})).toEqual([])
  })
})
