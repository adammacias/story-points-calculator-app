"use client";

import { CloseOutlined } from '@ant-design/icons'
import { useId } from 'react'

type DialogProps = {
  ref: React.RefObject<HTMLDialogElement | null>;
  title: string;
  closeLabel: string;
  children: React.ReactNode;
};

export const Dialog: React.FC<DialogProps> = ({ ref, title, closeLabel, children }) => {
  const titleId = useId()

  // O conteúdo cobre todo o modal, então um clique no próprio <dialog> foi no fundo.
  const handleBackdropClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) event.currentTarget.close()
  }

  return (
    <dialog ref={ref} className="dialog" aria-labelledby={titleId} onClick={handleBackdropClick}>
      <div className="dialog-header">
        <h2 id={titleId} className="text-xl font-bold">{title}</h2>
        <button
          type="button"
          className="toolbar-button"
          aria-label={closeLabel}
          title={closeLabel}
          onClick={() => ref.current?.close()}
        >
          <CloseOutlined aria-hidden />
        </button>
      </div>

      <div className="px-6 pb-6">{children}</div>
    </dialog>
  )
}
