import { createBrowserStore } from './browser-store'
import { DEFAULT_SCALE, Scale } from './estimate'

export type ScaleId = 'default' | 'fibonacci' | 'half' | 'double' | 'linear';

export const DEFAULT_SCALE_ID: ScaleId = 'default'

// Links e histórico guardam só o nome da escala, então mudar valores daqui
// muda estimativas já feitas. Para outros valores, crie uma escala nova.
export const SCALES: Record<ScaleId, Scale> = {
  default: DEFAULT_SCALE,
  fibonacci: [1, 2, 3, 5, 8, 13, 21, 34, 55],
  half: [0.5, 1, 2, 3, 5, 8, 13, 20, 40],
  double: [1, 2, 4, 8, 16, 32, 64, 128, 256],
  linear: [1, 2, 3, 4, 5, 6, 7, 8, 9],
}

export const SCALE_IDS = Object.keys(SCALES) as ScaleId[]

export const isScaleId = (value: unknown): value is ScaleId => SCALE_IDS.some((id) => id === value)

export const scaleStore = createBrowserStore<ScaleId>(
  'scale',
  DEFAULT_SCALE_ID,
  (json) => (isScaleId(json) ? json : DEFAULT_SCALE_ID),
)
