import { createBrowserStore } from './browser-store'
import { DEFAULT_SCALE, Scale } from './estimate'

export type PresetId = 'fibonacci' | 'poker' | 'half' | 'double' | 'linear';

// A escala personalizada é identificada pelos próprios valores, como "1-2-3-5-8-13-21-34-55".
export type CustomScaleId = `${number}-${string}`;

export type ScaleId = PresetId | CustomScaleId;

export const DEFAULT_SCALE_ID: ScaleId = 'fibonacci'

export const MIN_POINTS = 0.1

export const MAX_POINTS = 999

// Links e histórico guardam só o nome da escala, então mudar valores daqui
// muda estimativas já feitas. Para outros valores, crie uma escala nova.
export const PRESETS: Record<PresetId, Scale> = {
  fibonacci: DEFAULT_SCALE,
  poker: [1, 2, 3, 5, 8, 13, 20, 40, 100],
  half: [0.5, 1, 2, 3, 5, 8, 13, 20, 40],
  double: [1, 2, 4, 8, 16, 32, 64, 128, 256],
  linear: [1, 2, 3, 4, 5, 6, 7, 8, 9],
}

export const PRESET_IDS = Object.keys(PRESETS) as PresetId[]

const isPresetId = (value: unknown): value is PresetId => PRESET_IDS.some((id) => id === value)

const isPoints = (points: number) =>
  points >= MIN_POINTS && points <= MAX_POINTS && Number(points.toFixed(1)) === points

const parseValues = (id: string) => id.split('-').map(Number)

// Valores podem se repetir, para times que usam menos de nove tamanhos.
export const getCustomScaleId = (scale: Scale): CustomScaleId | null => {
  const isValid = scale.length === DEFAULT_SCALE.length
    && scale.every((points, step) => isPoints(points) && (step === 0 || points >= scale[step - 1]))

  return isValid ? scale.join('-') as CustomScaleId : null
}

export const isCustomScaleId = (value: unknown): value is CustomScaleId =>
  typeof value === 'string' && getCustomScaleId(parseValues(value)) === value

export const isScaleId = (value: unknown): value is ScaleId => isPresetId(value) || isCustomScaleId(value)

export const getScale = (id: ScaleId): Scale => (isPresetId(id) ? PRESETS[id] : parseValues(id))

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
