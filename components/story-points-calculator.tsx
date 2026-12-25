"use client";

import React, { useEffect, useRef, useState } from 'react';
import { SaveOutlined } from '@ant-design/icons';

import { CopyButton } from '@/components/copy-button'
import { HistoryDialog } from '@/components/history-dialog'
import { LanguageSwitch } from '@/components/language-switch'
import { LevelSlider } from '@/components/level-slider'
import { ScaleTable } from '@/components/scale-table'
import { SettingsDialog } from '@/components/settings-dialog'
import { STATUS_COLORS } from '@/components/status-colors'
import { ThemeToggle } from '@/components/theme-toggle'
import { useBrowserStore } from '@/lib/browser-store'
import { getAdvice, getPoints, getStatus, getStep } from '@/lib/estimate'
import { addEntry, historyStore } from '@/lib/history'
import { DICTIONARIES, LOCALE_PATHS, Locale } from '@/lib/i18n'
import { ScaleId, getScale, isCustomScaleId } from '@/lib/scale'
import { customScaleStore, scaleStore } from '@/lib/scale-store'
import { Settings, settingsStore } from '@/lib/settings'
import { MAX_TASK_LENGTH, SharedEstimate, buildHash, parseHash } from '@/lib/share'
import { useHydrated } from '@/lib/use-hydrated'

// O Safari limita quantas vezes por minuto a URL pode mudar.
const URL_DELAY_MS = 300

// Um ícone para cada posição da escala.
const STEP_ICONS = ['🛴', '🚲', '🛵', '🚗', '🚛', '🚤', '🚁', '🛩', '🚀']

type StoryPointsCalculatorProps = {
  locale: Locale;
};

// Sem escala própria, a estimativa segue a escala do time salva no navegador.
type FormData = Omit<SharedEstimate, 'scaleId'> & {
  scaleId: ScaleId | null;
};

const EMPTY_FORM: FormData = { uncertainty: 0, complexity: 0, task: '', scaleId: null }

type CalculatorProps = StoryPointsCalculatorProps & {
  initialEstimate: FormData;
};

const Calculator: React.FC<CalculatorProps> = ({ locale, initialEstimate }) => {
  const messages = DICTIONARIES[locale]

  const [formData, setFormData] = useState(initialEstimate);

  const [isSaved, setIsSaved] = useState(false)

  const taskRef = useRef<HTMLInputElement>(null)

  const savedSettings = useBrowserStore(settingsStore)

  // Um título que veio em um link ou no histórico aparece mesmo com o campo desligado.
  const [hasReceivedTask, setHasReceivedTask] = useState(initialEstimate.task !== '')

  const settings = { ...savedSettings, showTask: savedSettings.showTask || hasReceivedTask }

  const { showTask, showHistory, showTable } = settings

  const task = showTask ? formData.task.trim() : ''

  const teamScaleId = useBrowserStore(scaleStore)

  const scaleId = formData.scaleId ?? teamScaleId

  const scale = getScale(scaleId)

  const hash = buildHash({ ...formData, task, scaleId })

  const emptyHash = buildHash({ ...EMPTY_FORM, scaleId: teamScaleId })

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
      if (!estimate) return

      setFormData(estimate)
      setHasReceivedTask(estimate.task !== '')
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const updateEstimate = (changes: Partial<FormData>) => {
    setFormData({ ...formData, ...changes });
    setIsSaved(false)
  };

  const handleSave = () => {
    // Sem título, o navegador leva ao campo e explica o que falta.
    if (taskRef.current && !taskRef.current.reportValidity()) return

    historyStore.write(addEntry(historyStore.read(), { ...formData, task, scaleId, savedAt: Date.now() }))
    setIsSaved(true)
  }

  const handleOpen = ({ uncertainty, complexity, task, scaleId }: SharedEstimate) => {
    updateEstimate({ uncertainty, complexity, task, scaleId })
    setHasReceivedTask(task !== '')
    window.scrollTo({ top: 0 })
  }

  const handleChangeSettings = (changes: Partial<Settings>) => {
    settingsStore.write({ ...savedSettings, ...changes })
    if ('showTask' in changes) setHasReceivedTask(false)
  }

  const handleChangeScale = (newScaleId: ScaleId) => {
    scaleStore.write(newScaleId)
    if (isCustomScaleId(newScaleId)) customScaleStore.write(newScaleId)
    updateEstimate({ scaleId: null })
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
    <main data-status={status} className="relative min-h-dvh text-center">
      <div className="toolbar">
        <LanguageSwitch locale={locale} hash={hash} />
        <ThemeToggle label={messages.toggleTheme} />
        <SettingsDialog
          settings={settings}
          scaleId={scaleId}
          messages={messages}
          onChangeSettings={handleChangeSettings}
          onChangeScale={handleChangeScale}
        />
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
        className="grid content-start lg:content-center w-full max-w-[640px] gap-10 px-6 py-8 justify-self-center lg:px-10 lg:pt-20"
        style={{ gridArea: 'form' }}
      >
        {scaleId !== teamScaleId && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <p role="status">{messages.otherScale}</p>
            <button type="button" className="button" onClick={() => handleChangeScale(scaleId)}>
              {messages.adoptScale}
            </button>
            <button type="button" className="button" onClick={() => updateEstimate({ scaleId: null })}>
              {messages.useMyScale}
            </button>
          </div>
        )}

        <div className="grid content-center min-w-0 gap-8 sm:gap-10">
          {showTask && (
            <input
              ref={taskRef}
              type="text"
              aria-label={messages.taskTitle}
              required={showHistory}
              // Exige algo além de espaços.
              pattern=".*\S.*"
              maxLength={MAX_TASK_LENGTH}
              autoComplete="off"
              placeholder={messages.taskPlaceholder}
              className="field"
              value={formData.task}
              onChange={event => updateEstimate({ task: event.target.value })}
            />
          )}

          <div>
            <p className="mb-4 text-2xl">
              {messages.uncertainty}: <strong key={formData.uncertainty} className="inline-block fade-in">{messages.levels[formData.uncertainty]}</strong>
            </p>
            <LevelSlider
              label={messages.uncertainty}
              decreaseLabel={messages.decrease.uncertainty}
              increaseLabel={messages.increase.uncertainty}
              value={formData.uncertainty}
              describe={level => `${messages.levels[level]}. ${messages.levelExamples.uncertainty[level]}`}
              onChange={uncertainty => updateEstimate({ uncertainty })}
            />
            <p key={`example-${formData.uncertainty}`} className="mt-4 text-base text-gray-600 fade-in dark:text-gray-400 min-h-12 lg:min-h-6">
              {messages.levelExamples.uncertainty[formData.uncertainty]}
            </p>
          </div>

          <div>
            <p className="mb-4 text-2xl">
              {messages.complexity}: <strong key={formData.complexity} className="inline-block fade-in">{messages.levels[formData.complexity]}</strong>
            </p>
            <LevelSlider
              label={messages.complexity}
              decreaseLabel={messages.decrease.complexity}
              increaseLabel={messages.increase.complexity}
              value={formData.complexity}
              describe={level => `${messages.levels[level]}. ${messages.levelExamples.complexity[level]}`}
              onChange={complexity => updateEstimate({ complexity })}
            />
            <p key={`example-${formData.complexity}`} className="mt-4 text-base text-gray-600 fade-in dark:text-gray-400 min-h-12 lg:min-h-6">
              {messages.levelExamples.complexity[formData.complexity]}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <CopyButton
              label={messages.copy}
              copiedLabel={messages.copied}
              errorLabel={messages.copyError}
              getText={getShareText}
            />
            {showHistory && (
              <>
                <button type="button" className="button" onClick={handleSave}>
                  <SaveOutlined aria-hidden />
                  {messages.save}
                </button>
                <HistoryDialog messages={messages} onOpen={handleOpen} />
              </>
            )}
            <p role="status" className="text-sm basis-full min-h-5">
              {isSaved && messages.saved}
            </p>
          </div>
        </div>

        {showTable && <ScaleTable estimate={formData} scale={scale} messages={messages} />}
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
