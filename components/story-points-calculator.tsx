"use client";

import React, { useState } from 'react';
import { FrownOutlined, SmileOutlined } from '@ant-design/icons';
import { ConfigProvider, Slider, SliderSingleProps } from 'antd';

import { LanguageSwitch } from '@/components/language-switch'
import { ThemeToggle } from '@/components/theme-toggle'
import { Estimate, MAX_LEVEL, getAdvice, getPoints, getStatus } from '@/lib/estimate'
import { DICTIONARIES, Locale } from '@/lib/i18n'

const POINT_ICONS = new Map([
  [1, '🛴'],
  [2, '🚲'],
  [3, '🛵'],
  [5, '🚗'],
  [8, '🚛'],
  [13, '🚤'],
  [20, '🚁'],
  [40, '🛩'],
  [100, '🚀'],
])

const STATUS_COLORS = {
  danger: 'bg-red-200 dark:bg-red-900',
  warning: 'bg-yellow-200 dark:bg-yellow-900',
  ok: 'bg-green-200 dark:bg-green-900',
}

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

export const StoryPointsCalculator: React.FC<StoryPointsCalculatorProps> = ({ locale }) => {
  const messages = DICTIONARIES[locale]

  const [formData, setFormData] = useState<Estimate>({
    uncertainty: 0,
    complexity: 0,
  });

  const handleInputChange = (
    value: number,
    field: keyof Estimate
  ) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const result = getPoints(formData)

  const status = getStatus(formData)

  return (
    <main className="relative min-h-dvh text-center">
      <div className="toolbar">
        <LanguageSwitch locale={locale} />
        <ThemeToggle label={messages.toggleTheme} />
      </div>

      <h1 className="sr-only">{messages.title}</h1>

      <section
        role="status"
        aria-label={messages.result}
        className={`result grid content-center gap-2 px-6 py-8 ${STATUS_COLORS[status]}`}
        style={{ gridArea: 'result' }}
      >
        <p key={`icon-${result}`} aria-hidden className="pop-in leading-normal text-7xl sm:text-8xl">
          {POINT_ICONS.get(result)}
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

      <form
        className='grid content-center w-full max-w-[800px] gap-8 px-6 py-8 justify-self-center sm:gap-12'
        style={{ gridArea: 'form' }}
      >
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
            onChange={value => handleInputChange(value, 'uncertainty')}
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
            onChange={value => handleInputChange(value, 'complexity')}
          />
          <p key={`example-${formData.complexity}`} className="mt-4 text-base text-gray-600 fade-in dark:text-gray-400 min-h-12">
            {messages.levelExamples.complexity[formData.complexity]}
          </p>
        </div>
      </form>
    </main>
  );
};
