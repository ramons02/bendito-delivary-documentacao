import { useState } from 'react'
import FormVenda from './FormVenda.jsx'
import FormSaida from './FormSaida.jsx'

export default function Lancar({ onLancar }) {
  const [tipo, setTipo] = useState('venda')
  const [aviso, setAviso] = useState('')

  const confirmar = (mov, texto) => {
    onLancar(mov)
    setAviso(texto)
    setTimeout(() => setAviso(''), 2500)
  }

  return (
    <section className="cartao lancar">
      <div className="seletor" role="tablist" aria-label="Tipo de lançamento">
        <button
          type="button"
          role="tab"
          aria-selected={tipo === 'venda'}
          className={`seletor-item ${tipo === 'venda' ? 'ativo venda' : ''}`}
          onClick={() => setTipo('venda')}
        >
          Nova venda
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tipo === 'saida'}
          className={`seletor-item ${tipo === 'saida' ? 'ativo saida' : ''}`}
          onClick={() => setTipo('saida')}
        >
          Nova saída
        </button>
      </div>
      {aviso && (
        <div className="aviso-ok" role="status">
          {aviso}
        </div>
      )}
      {tipo === 'venda' ? (
        <FormVenda onConfirmar={(m) => confirmar(m, 'Venda registrada.')} />
      ) : (
        <FormSaida onConfirmar={(m) => confirmar(m, 'Saída registrada.')} />
      )}
    </section>
  )
}
