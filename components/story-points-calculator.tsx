"use client";

import React, { useEffect, useState } from 'react';
import { FrownOutlined, SaveOutlined, SmileOutlined } from '@ant-design/icons';
import { ConfigProvider, Slider, SliderSingleProps } from 'antd';

import { CopyButton } from '@/components/copy-button'
import { HistoryList } from '@/components/history-list'
import { LanguageSwitch } from '@/components/language-switch'
import { ScaleEditor } from '@/components/scale-editor'
import { ScaleTable } from '@/components/scale-table'
import { STATUS_COLORS } from '@/components/status-colors'
import { ThemeToggle } from '@/components/theme-toggle'
import { useBrowserStore } from '@/lib/browser-store'
import { MAX_LEVEL, Scale, getAdvice, getPoints, getStatus, getStep } from '@/lib/estimate'
import { addEntry, historyStore } from '@/lib/history'
import { DICTIONARIES, LOCALE_PATHS, Locale } from '@/lib/i18n'
import { isSameScale, scaleStore } from '@/lib/scale'
import { MAX_TASK_LENGTH, SharedEstimate, buildHash, parseHash } from '@/lib/share'
import { useHydrated } from '@/lib/use-hydrated'

// O Safari limita quantas vezes por minuto a URL pode mudar.
const URL_DELAY_MS = 300

// Um ícone para cada posição da escala.
const STEP_ICONS = ['🛴', '🚲', '🛵', '🚗', '🚛', '🚤', '🚁', '🛩', '🚀']

// Variáveis CSS deixam o slider trocar de tema junto com a página.
const SLIDER_THEME = {
  components: {
    Slider: {
      railBg: 'var(--slider-rail)',
      railHoverBg: 'var(--slider-rail)',
      trackBg: 'var(--slider-track)',
      trackHoverBg: 'var(--slider-track)',
      handleColor: 'var(--slider-track)',
    },
  },
}

type StoryPointsCalculatorProps = {
  locale: Locale;
};

// Sem escala própria, a estimativa segue a escala do time salva no navegador.
type FormData = Omit<SharedEstimate, 'scale'> & {
  scale: Scale | null;
};

const EMPTY_FORM: FormData = { uncertainty: 0, complexity: 0, task: '', scale: null }

type CalculatorProps = StoryPointsCalculatorProps & {
  initialEstimate: FormData;
};

const IconSlider: React.FC<SliderSingleProps> = (props) => {
  const { max, min, value } = props;
  const mid = Number((((max || 0) - (min || 0)) / 2).toFixed(5));
  const preColorCls = (value || 0) > mid ? '' : 'icon-wrapper-active';
  const nextColorCls = (value || 0) > mid ? 'icon-wrapper-active' : '';

  return (
    <div className="icon-wrapper">
      <SmileOutlined aria-hidden className={preColorCls} />
      <ConfigProvider theme={SLIDER_THEME}>
        <Slider {...props} />
      </ConfigProvider>
      <FrownOutlined aria-hidden className={nextColorCls} />
    </div>
  );
};

const Calculator: React.FC<CalculatorProps> = ({ locale, initialEstimate }) => {
  const messages = DICTIONARIES[locale]

  const [formData, setFormData] = useState(initialEstimate);

  const [isSaved, setIsSaved] = useState(false)

  const task = formData.task.trim()

  const teamScale = useBrowserStore(scaleStore)

  const scale = formData.scale ?? teamScale

  const hash = buildHash({ ...formData, scale })

  const emptyHash = buildHash({ ...EMPTY_FORM, scale: teamScale })

  useEffect(() => {
    const isUntouched = !location.hash && hash === emptyHash
    if (isUntouched || location.hash === hash) return

    const timer = setTimeout(() => history.replaceState(null, '', hash), URL_DELAY_MS)
    return () => clearTimeout(timer)
  }, [hash, emptyHash])

  // Um link colado na mesma aba só troca o hash, sem recarregar a página.
  useEffect(() => {
    const handleHashChange = () => {
      const estimate = parseHash(location.hash)
      if (estimate) setFormData(estimate)
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const updateEstimate = (changes: Partial<FormData>) => {
    setFormData({ ...formData, ...changes });
    setIsSaved(false)
  };

  const handleSave = (event: React.SyntheticEvent) => {
    event.preventDefault()
    if (!task) return

    historyStore.write(addEntry(historyStore.read(), { ...formData, task, scale, savedAt: Date.now() }))
    setIsSaved(true)
  }

  const handleOpen = ({ uncertainty, complexity, task, scale }: SharedEstimate) => {
    updateEstimate({ uncertainty, complexity, task, scale })
    window.scrollTo({ top: 0 })
  }

  const handleSaveScale = (newScale: Scale) => {
    scaleStore.write(newScale)
    updateEstimate({ scale: null })
  }

  const result = getPoints(formData, scale)

  const status = getStatus(formData)

  const getShareText = () => {
    const levels = (['uncertainty', 'complexity'] as const)
      .map((field) => `${messages[field]}: ${messages.levels[formData[field]]}`)
      .join(', ')

    return `${task && `${task}: `}${messages.points(result)} (${levels})\n${location.origin}${LOCALE_PATHS[locale]}${hash}`
  }

  return (
    <main className="relative min-h-dvh text-center">
      <div className="toolbar">
        <LanguageSwitch locale={locale} hash={hash} />
        <ThemeToggle label={messages.toggleTheme} />
      </div>

      <h1 className="sr-only">{messages.title}</h1>

      <section
        role="status"
        aria-label={messages.result}
        className={`result grid content-center gap-2 px-6 py-8 ${STATUS_COLORS[status]}`}
        style={{ gridArea: 'result' }}
      >
        <p key={`icon-${getStep(formData)}`} aria-hidden className="pop-in leading-normal text-7xl sm:text-8xl">
          {STEP_ICONS[getStep(formData)]}
        </p>
        <p key={`points-${result}`} className="fade-in text-4xl font-bold leading-normal sm:text-5xl">
          {messages.points(result)}
        </p>
        {getAdvice(formData).map((advice) => (
          <p key={advice} className="fade-in max-w-2xl mx-auto text-xl leading-snug sm:text-3xl">
            {messages.advice[advice]}
          </p>
        ))}
      </section>

      <div
        className="grid items-start w-full max-w-[800px] gap-10 px-6 py-8 justify-self-center lg:max-w-6xl lg:grid-cols-2 lg:gap-16"
        style={{ gridArea: 'form' }}
      >
        {!isSameScale(scale, teamScale) && (
          <div className="flex flex-wrap items-center justify-center gap-3 lg:col-span-2">
            <p role="status">{messages.otherScale}</p>
            <button type="button" className="button" onClick={() => handleSaveScale(scale)}>
              {messages.adoptScale}
            </button>
            <button type="button" className="button" onClick={() => updateEstimate({ scale: null })}>
              {messages.useMyScale}
            </button>
          </div>
        )}

        <form className="grid content-center min-w-0 gap-8 sm:gap-10" onSubmit={handleSave}>
          <div>
            <p className="mb-4 text-2xl">
              {messages.uncertainty}: <strong key={formData.uncertainty} className="inline-block fade-in">{messages.levels[formData.uncertainty]}</strong>
            </p>
            <IconSlider
              min={0} max={MAX_LEVEL}
              value={formData.uncertainty}
              tooltip={{ open: false }}
              ariaLabelForHandle={messages.uncertainty}
              ariaValueTextFormatterForHandle={value => `${messages.levels[value]}. ${messages.levelExamples.uncertainty[value]}`}
              onChange={value => updateEstimate({ uncertainty: value })}
            />
            <p key={`example-${formData.uncertainty}`} className="mt-4 text-base text-gray-600 fade-in dark:text-gray-400 min-h-12">
              {messages.levelExamples.uncertainty[formData.uncertainty]}
            </p>
          </div>

          <div>
            <p className="mb-4 text-2xl">
              {messages.complexity}: <strong key={formData.complexity} className="inline-block fade-in">{messages.levels[formData.complexity]}</strong>
            </p>
            <IconSlider
              min={0} max={MAX_LEVEL}
              value={formData.complexity}
              tooltip={{ open: false }}
              ariaLabelForHandle={messages.complexity}
              ariaValueTextFormatterForHandle={value => `${messages.levels[value]}. ${messages.levelExamples.complexity[value]}`}
              onChange={value => updateEstimate({ complexity: value })}
            />
            <p key={`example-${formData.complexity}`} className="mt-4 text-base text-gray-600 fade-in dark:text-gray-400 min-h-12">
              {messages.levelExamples.complexity[formData.complexity]}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <label className="text-left basis-full">
              <span className="block mb-1 font-medium">{messages.taskName}</span>
              <input
                type="text"
                required
                // Exige algo além de espaços.
                pattern=".*\S.*"
                maxLength={MAX_TASK_LENGTH}
                autoComplete="off"
                placeholder={messages.taskPlaceholder}
                className="field"
                value={formData.task}
                onChange={event => updateEstimate({ task: event.target.value })}
              />
            </label>
            <button type="submit" className="button">
              <SaveOutlined aria-hidden />
              {messages.save}
            </button>
            <CopyButton
              label={messages.copy}
              copiedLabel={messages.copied}
              errorLabel={messages.copyError}
              getText={getShareText}
            />
            <p role="status" className="text-sm basis-full min-h-5">
              {isSaved && messages.saved}
            </p>
          </div>
        </form>

        <div className="min-w-0">
          <ScaleTable estimate={formData} scale={scale} messages={messages} />
          <ScaleEditor scale={scale} messages={messages} onSave={handleSaveScale} />
        </div>

        <HistoryList messages={messages} onOpen={handleOpen} />
      </div>
    </main>
  );
};

// O HTML estático não conhece o hash: a estimativa do link entra logo após a hidratação.
export const StoryPointsCalculator: React.FC<StoryPointsCalculatorProps> = ({ locale }) => {
  const isHydrated = useHydrated()
  const linkEstimate = isHydrated ? parseHash(location.hash) : null

  return (
    <Calculator
      key={isHydrated ? 'browser' : 'static'}
      locale={locale}
      initialEstimate={linkEstimate ?? EMPTY_FORM}
    />
  )
}
