import { createBrowserStore } from './browser-store'
import { DEFAULT_SCALE } from './estimate'
import { CustomScaleId, DEFAULT_SCALE_ID, ScaleId, isCustomScaleId, isScaleId } from './scale'

export const scaleStore = createBrowserStore<ScaleId>(
  'scale',
  DEFAULT_SCALE_ID,
  (json) => (isScaleId(json) ? json : DEFAULT_SCALE_ID),
)

const INITIAL_CUSTOM_ID = DEFAULT_SCALE.join('-') as CustomScaleId

// Guarda os valores digitados mesmo enquanto o time usa uma escala pronta.
export const customScaleStore = createBrowserStore<CustomScaleId>(
  'custom-scale',
  INITIAL_CUSTOM_ID,
  (json) => (isCustomScaleId(json) ? json : INITIAL_CUSTOM_ID),
)
