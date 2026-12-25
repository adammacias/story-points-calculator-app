import { describe, expect, it } from 'vitest'

import { MAX_LEVEL } from './estimate'
import { MAX_TASK_LENGTH, buildHash, parseHash } from './share'

const levels = Array.from({ length: MAX_LEVEL + 1 }, (_, level) => level)

describe('link da estimativa', () => {
  it('conta os níveis de 1 a 5', () => {
    expect(buildHash({ uncertainty: 0, complexity: 4, task: '' })).toBe('#u=1&c=5')
  })

  it('volta à mesma estimativa em todas as combinações', () => {
    for (const uncertainty of levels) {
      for (const complexity of levels) {
        const estimate = { uncertainty, complexity, task: '' }
        expect(parseHash(buildHash(estimate))).toEqual(estimate)
      }
    }
  })

  it('preserva acentos e símbolos no nome da tarefa', () => {
    const estimate = { uncertainty: 1, complexity: 2, task: 'PROJ-12: ação & reação #1 = 100% + 🚀' }
    expect(parseHash(buildHash(estimate))).toEqual(estimate)
  })

  it('corta nomes longos demais', () => {
    expect(parseHash(`#u=1&c=1&t=${'a'.repeat(500)}`)?.task).toHaveLength(MAX_TASK_LENGTH)
  })

  it.each(['', '#', '#u=1', '#u=0&c=1', '#u=6&c=1', '#u=1.5&c=1', '#u=a&c=1', '#u=&c=1'])(
    'ignora o link inválido "%s"',
    (hash) => expect(parseHash(hash)).toBeNull(),
  )
})
