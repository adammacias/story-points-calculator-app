"use client";

import React, { useState } from 'react';
import { FrownOutlined, SmileOutlined } from '@ant-design/icons';
import { ConfigProvider, Slider, SliderSingleProps } from 'antd';

import { ThemeToggle } from '@/components/theme-toggle'
import { Estimate, MAX_LEVEL, getAdvice, getPoints, getStatus } from '@/lib/estimate'
import { LEVEL_EXAMPLES, LEVEL_LABELS } from '@/lib/levels'

const MESSAGES = {
  uncertainty: 'Incerteza',
  complexity: 'Complexidade',
  points: new Map([
    [1, { icon: '🛴', title: '1 Ponto' }],
    [2, { icon: '🚲', title: '2 Pontos' }],
    [3, { icon: '🛵', title: '3 Pontos' }],
    [5, { icon: '🚗 ', title: '5 Pontos' }],
    [8, { icon: '🚛', title: '8 Pontos' }],
    [13, { icon: '🚤', title: '13 Pontos' }],
    [20, { icon: '🚁', title: '20 Pontos' }],
    [40, { icon: '🛩', title: '40 Pontos' }],
    [100, { icon: '🚀', title: '100 Pontos' }],
  ]),
  description: new Map([
    ['refine', 'Incerteza técnica e/ou de negócio está alta, que tal REFINAR a tarefa?'],
    ['split', 'A tarefa está grande, que tal DIVIDIR em partes menores?'],
    ['simplify', 'Complexidade está alta, mas o tamanho é aceitável. Dá para SIMPLIFICAR algo?'],
    ['ok', 'Tudo certo! Tarefa com tamanho ideal.']
  ])
}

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

type FormProps = {};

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

const Home: React.FC<FormProps> = () => {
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
        <ThemeToggle label="Alternar tema claro e escuro" />
      </div>

      <h1 className="sr-only">Calculadora de Story Points</h1>

      {
        MESSAGES.points.get(result) &&
        <section
          role="status"
          aria-label="Resultado"
          className={`grid content-center gap-2 px-6 py-8 ${STATUS_COLORS[status]}`}
          style={{ gridArea: 'result' }}
        >
          <p aria-hidden className="leading-normal text-7xl sm:text-8xl">
            {MESSAGES.points.get(result)?.icon}
          </p>
          <p className="text-4xl font-bold leading-normal sm:text-5xl">
            {MESSAGES.points.get(result)?.title}
          </p>
          {getAdvice(formData).map((advice) => (
            <p key={advice} className="max-w-2xl mx-auto text-xl leading-snug sm:text-3xl">
              {MESSAGES.description.get(advice)}
            </p>
          ))}
        </section>
      }

      <form
        className='grid content-center w-full max-w-[800px] gap-8 px-6 py-8 justify-self-center sm:gap-12'
        style={{ gridArea: 'form' }}
      >
        <div>
          <p className="mb-4 text-2xl">
            {MESSAGES.uncertainty}: <strong>{LEVEL_LABELS[formData.uncertainty]}</strong>
          </p>
          <IconSlider
            min={0} max={MAX_LEVEL}
            value={formData.uncertainty}
            tooltip={{ open: false }}
            ariaLabelForHandle={MESSAGES.uncertainty}
            ariaValueTextFormatterForHandle={value => `${LEVEL_LABELS[value]}. ${LEVEL_EXAMPLES.uncertainty[value]}`}
            onChange={value => handleInputChange(value, 'uncertainty')}
          />
          <p className="mt-4 text-base text-gray-600 dark:text-gray-400 min-h-12">
            {LEVEL_EXAMPLES.uncertainty[formData.uncertainty]}
          </p>
        </div>

        <div>
          <p className="mb-4 text-2xl">
            {MESSAGES.complexity}: <strong>{LEVEL_LABELS[formData.complexity]}</strong>
          </p>
          <IconSlider
            min={0} max={MAX_LEVEL}
            value={formData.complexity}
            tooltip={{ open: false }}
            ariaLabelForHandle={MESSAGES.complexity}
            ariaValueTextFormatterForHandle={value => `${LEVEL_LABELS[value]}. ${LEVEL_EXAMPLES.complexity[value]}`}
            onChange={value => handleInputChange(value, 'complexity')}
          />
          <p className="mt-4 text-base text-gray-600 dark:text-gray-400 min-h-12">
            {LEVEL_EXAMPLES.complexity[formData.complexity]}
          </p>
        </div>
      </form>
    </main>
  );
};

export default Home;