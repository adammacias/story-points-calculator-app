import { DEFAULT_SCALE, Estimate, MAX_LEVEL, Scale } from './estimate'
import { isSameScale, isScale } from './scale'

export const MAX_TASK_LENGTH = 120

export type SharedEstimate = Estimate & {
  task: string;
  scale: Scale;
};

// Nos links os níveis vão de 1 a 5, como as pessoas contam.
const parseLevel = (value: string | null) => {
  const level = Number(value) - 1
  return value && Number.isInteger(level) && level >= 0 && level <= MAX_LEVEL ? level : null
}

// Sem escala no link, vale a padrão.
const parseScale = (value: string | null) => {
  if (value === null) return DEFAULT_SCALE

  const scale = value.split('-').map(Number)
  return isScale(scale) ? scale : null
}

// A estimativa fica no hash, que o navegador não envia ao servidor.
export const buildHash = ({ uncertainty, complexity, task, scale }: SharedEstimate) => {
  const params = new URLSearchParams({ u: `${uncertainty + 1}`, c: `${complexity + 1}` })
  if (task.trim()) params.set('t', task.trim())
  if (!isSameScale(scale, DEFAULT_SCALE)) params.set('s', scale.join('-'))

  return `#${params}`
}

export const parseHash = (hash: string): SharedEstimate | null => {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const uncertainty = parseLevel(params.get('u'))
  const complexity = parseLevel(params.get('c'))
  const scale = parseScale(params.get('s'))
  if (uncertainty === null || complexity === null || scale === null) return null

  return {
    uncertainty,
    complexity,
    task: (params.get('t') ?? '').trim().slice(0, MAX_TASK_LENGTH),
    scale,
  }
}
