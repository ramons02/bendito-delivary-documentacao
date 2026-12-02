import { useEffect, useRef, useState } from 'react'
import { copiarTexto } from '../utils.js'

// O aviso fica 2 segundos a partir do último toque: cada toque cancela o prazo anterior (spec 022).
export default function BotaoCopiar({ texto, rotulo, className = 'botao botao-mini botao-contorno' }) {
  const [estado, setEstado] = useState('')
  const prazo = useRef(null)

  useEffect(() => () => clearTimeout(prazo.current), [])

  const copiar = async (evento) => {
    const janela = evento.currentTarget.closest('[role="dialog"]')
    const ok = await copiarTexto(texto, janela)
    setEstado(ok ? 'ok' : 'falha')
    clearTimeout(prazo.current)
    prazo.current = setTimeout(() => setEstado(''), 2000)
  }

  return (
    <button type="button" className={className} onClick={copiar}>
      {estado === 'ok' ? 'Copiado' : estado === 'falha' ? 'Não foi possível copiar' : rotulo}
    </button>
  )
}
