import { createBrowserStore } from './browser-store'
import { DEFAULT_SCALE, Scale } from './estimate'

export const MIN_POINTS = 0.1

export const MAX_POINTS = 999

const isPoints = (value: unknown) =>
  typeof value === 'number' && value >= MIN_POINTS && value <= MAX_POINTS && Number(value.toFixed(1)) === value

// Valores podem se repetir, para times que usam menos de nove tamanhos.
export const isScale = (value: unknown): value is Scale =>
  Array.isArray(value)
  && value.length === DEFAULT_SCALE.length
  && value.every(isPoints)
  && value.every((points, step) => step === 0 || points >= value[step - 1])

export const isSameScale = (a: Scale, b: Scale) => a.every((points, step) => points === b[step])

export const scaleStore = createBrowserStore<Scale>(
  'scale',
  DEFAULT_SCALE,
  (json) => (isScale(json) ? json : DEFAULT_SCALE),
)
