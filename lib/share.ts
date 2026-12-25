import { Estimate, MAX_LEVEL } from './estimate'
import { DEFAULT_SCALE_ID, ScaleId, isScaleId } from './scale'

export const MAX_TASK_LENGTH = 120

export type SharedEstimate = Estimate & {
  task: string;
  scaleId: ScaleId;
};

// Nos links os níveis vão de 1 a 5, como as pessoas contam.
const parseLevel = (value: string | null) => {
  const level = Number(value) - 1
  return value && Number.isInteger(level) && level >= 0 && level <= MAX_LEVEL ? level : null
}

// A estimativa fica no hash, que o navegador não envia ao servidor.
export const buildHash = ({ uncertainty, complexity, task, scaleId }: SharedEstimate) => {
  const params = new URLSearchParams({ u: `${uncertainty + 1}`, c: `${complexity + 1}` })
  if (task.trim()) params.set('t', task.trim())
  // Sempre no link, para ele não mudar de pontos se a escala inicial mudar.
  params.set('s', scaleId)

  return `#${params}`
}

export const parseHash = (hash: string): SharedEstimate | null => {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const uncertainty = parseLevel(params.get('u'))
  const complexity = parseLevel(params.get('c'))
  // Sem escala no link, vale a inicial.
  const scaleId = params.get('s') ?? DEFAULT_SCALE_ID
  if (uncertainty === null || complexity === null || !isScaleId(scaleId)) return null

  return {
    uncertainty,
    complexity,
    task: (params.get('t') ?? '').trim().slice(0, MAX_TASK_LENGTH),
    scaleId,
  }
}
