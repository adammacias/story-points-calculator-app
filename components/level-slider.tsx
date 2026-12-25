"use client";

import { MinusOutlined, PlusOutlined } from '@ant-design/icons'
import { ConfigProvider, Slider } from 'antd'

import { MAX_LEVEL } from '@/lib/estimate'

// Variáveis CSS deixam o slider acompanhar o tema e a cor do resultado.
const SLIDER_THEME = {
  components: {
    Slider: {
      railSize: 8,
      handleSize: 16,
      handleSizeHover: 18,
      railBg: 'var(--slider-rail)',
      railHoverBg: 'var(--slider-rail)',
      trackBg: 'var(--accent)',
      trackHoverBg: 'var(--accent)',
      handleColor: 'var(--accent)',
      handleActiveColor: 'var(--accent)',
      handleActiveOutlineColor: 'var(--accent-soft)',
    },
  },
}

type LevelSliderProps = {
  label: string;
  decreaseLabel: string;
  increaseLabel: string;
  value: number;
  describe: (level: number) => string;
  onChange: (level: number) => void;
};

export const LevelSlider: React.FC<LevelSliderProps> = (props) => {
  const { label, decreaseLabel, increaseLabel, value, describe, onChange } = props

  // `aria-disabled` mantém o foco do teclado no botão ao chegar no limite.
  const renderButton = (buttonLabel: string, level: number, icon: React.ReactNode) => {
    const isAtLimit = level < 0 || level > MAX_LEVEL

    return (
      <button
        type="button"
        className="level-button"
        aria-label={buttonLabel}
        title={buttonLabel}
        aria-disabled={isAtLimit}
        onClick={() => !isAtLimit && onChange(level)}
      >
        {icon}
      </button>
    )
  }

  return (
    <div className="level-slider">
      {renderButton(decreaseLabel, value - 1, <MinusOutlined aria-hidden />)}
      <ConfigProvider theme={SLIDER_THEME}>
        <Slider
          className="flex-1"
          min={0}
          max={MAX_LEVEL}
          value={value}
          tooltip={{ open: false }}
          ariaLabelForHandle={label}
          ariaValueTextFormatterForHandle={describe}
          onChange={onChange}
        />
      </ConfigProvider>
      {renderButton(increaseLabel, value + 1, <PlusOutlined aria-hidden />)}
    </div>
  )
}
