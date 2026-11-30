import { useState } from 'react'
import { copiarTexto } from '../utils.js'

export default function BotaoCopiar({ texto, rotulo, className = 'botao botao-mini botao-contorno' }) {
  const [estado, setEstado] = useState('')

  const copiar = async () => {
    const ok = await copiarTexto(texto)
    setEstado(ok ? 'ok' : 'falha')
    setTimeout(() => setEstado(''), 2000)
  }

  return (
    <button type="button" className={className} onClick={copiar}>
      {estado === 'ok' ? 'Copiado' : estado === 'falha' ? 'Não foi possível copiar' : rotulo}
    </button>
  )
}
