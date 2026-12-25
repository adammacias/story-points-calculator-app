import { Estimate, MAX_LEVEL } from './estimate'

export const DEFAULT_ESTIMATE: Estimate = { uncertainty: 0, complexity: 0 }

// Nos links os níveis vão de 1 a 5, como as pessoas contam.
const parseLevel = (value: string | null) => {
  const level = Number(value) - 1
  return value && Number.isInteger(level) && level >= 0 && level <= MAX_LEVEL ? level : null
}

// A estimativa fica no hash, que o navegador não envia ao servidor.
export const buildHash = ({ uncertainty, complexity }: Estimate) =>
  `#${new URLSearchParams({ u: `${uncertainty + 1}`, c: `${complexity + 1}` })}`

export const parseHash = (hash: string): Estimate | null => {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const uncertainty = parseLevel(params.get('u'))
  const complexity = parseLevel(params.get('c'))

  return uncertainty === null || complexity === null ? null : { uncertainty, complexity }
}
