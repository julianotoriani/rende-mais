import { useState } from 'react'

type Status = 'idle' | 'copied' | 'error'

const MESSAGES: Record<Status, string> = {
  idle: '',
  copied: 'Link copiado! Quem abrir verá esta mesma simulação.',
  error: 'Não foi possível copiar. Use o endereço da barra do navegador.',
}

/** Copia a URL atual, que já contém todos os campos da simulação. */
export function ShareButton() {
  const [status, setStatus] = useState<Status>('idle')

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setStatus('copied')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="share">
      <button type="button" className="button" onClick={() => void copyLink()}>
        Copiar link da simulação
      </button>
      <span className="share-status" role="status">
        {MESSAGES[status]}
      </span>
    </div>
  )
}
