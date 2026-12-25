"use client";

import { CheckOutlined, CopyOutlined } from '@ant-design/icons'
import { useEffect, useState } from 'react'

const FEEDBACK_MS = 2500

type CopyButtonProps = {
  className: string;
  label: string;
  copiedLabel: string;
  errorLabel: string;
  getText: () => string;
};

export const CopyButton: React.FC<CopyButtonProps> = ({ className, label, copiedLabel, errorLabel, getText }) => {
  const [feedback, setFeedback] = useState<'copied' | 'error' | null>(null)

  useEffect(() => {
    if (feedback !== 'copied') return

    const timer = setTimeout(() => setFeedback(null), FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [feedback])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getText())
      setFeedback('copied')
    } catch {
      setFeedback('error')
    }
  }

  return (
    <>
      <button type="button" className={className} data-copied={feedback === 'copied' || undefined} onClick={handleCopy}>
        {feedback === 'copied' ? <CheckOutlined aria-hidden /> : <CopyOutlined aria-hidden />}
        {feedback === 'copied' ? copiedLabel : label}
      </button>
      <span role="status" className={feedback === 'error' ? 'basis-full col-span-full text-sm' : 'sr-only'}>
        {feedback === 'copied' && copiedLabel}
        {feedback === 'error' && errorLabel}
      </span>
    </>
  )
}
