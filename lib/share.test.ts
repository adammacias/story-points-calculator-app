import { describe, expect, it } from 'vitest'

import { MAX_LEVEL } from './estimate'
import { buildHash, parseHash } from './share'

const levels = Array.from({ length: MAX_LEVEL + 1 }, (_, level) => level)

describe('link da estimativa', () => {
  it('conta os níveis de 1 a 5', () => {
    expect(buildHash({ uncertainty: 0, complexity: 4 })).toBe('#u=1&c=5')
  })

  it('volta à mesma estimativa em todas as combinações', () => {
    for (const uncertainty of levels) {
      for (const complexity of levels) {
        const estimate = { uncertainty, complexity }
        expect(parseHash(buildHash(estimate))).toEqual(estimate)
      }
    }
  })

  it.each(['', '#', '#u=1', '#u=0&c=1', '#u=6&c=1', '#u=1.5&c=1', '#u=a&c=1', '#u=&c=1'])(
    'ignora o link inválido "%s"',
    (hash) => expect(parseHash(hash)).toBeNull(),
  )
})
