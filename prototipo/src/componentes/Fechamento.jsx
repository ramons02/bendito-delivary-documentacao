import { useState } from 'react'
import { brl, calcular, arred, parseValor, situacaoDiferenca } from '../utils.js'
import CampoValor from './CampoValor.jsx'

export default function Fechamento({ dia, onCancelar, onEncerrar }) {
  const [etapa, setEtapa] = useState('contagem')
  const [texto, setTexto] = useState('')
  const [textoFundo, setTextoFundo] = useState('')
  const [erro, setErro] = useState('')
  const [erroFundo, setErroFundo] = useState('')
  const [apuracao, setApuracao] = useState({ contado: 0, fundo: 0 })

  const esperado = calcular({ ...dia, trocoInicial: apuracao.fundo }).gaveta
  const diferenca = arred(apuracao.contado - esperado)
  const sit = situacaoDiferenca(diferenca)

  const conferir = (e) => {
    e.preventDefault()
    const v = parseValor(texto)
    const f = textoFundo.trim() === '' ? 0 : parseValor(textoFundo)
    let ok = true
    if (Number.isNaN(v) || v < 0) {
      setErro('Informe o valor contado na gaveta.')
      ok = false
    }
    if (Number.isNaN(f) || f < 0) {
      setErroFundo('Informe um valor válido ou deixe em branco.')
      ok = false
    }
    if (!ok) return
    setApuracao({ contado: v, fundo: f })
    setEtapa('resultado')
  }

  return (
    <div className="modal-fundo" role="dialog" aria-modal="true" aria-label="Fechar o caixa do dia">
      <div className="modal">
        <h2 className="titulo-script">Fechar o caixa do dia</h2>

        {etapa === 'contagem' && (
          <form onSubmit={conferir} noValidate className="form">
            <p className="texto-suave">
              Conte o dinheiro que está na gaveta e informe o total. O valor esperado só aparece depois da sua
              contagem.
            </p>
            <CampoValor
              id="valor-contado"
              rotulo="Dinheiro contado na gaveta"
              valor={texto}
              onChange={(x) => {
                setTexto(x)
                setErro('')
              }}
              erro={erro}
              autoFocus
            />
            <CampoValor
              id="valor-fundo"
              rotulo="Troco que já estava na gaveta antes das vendas (opcional)"
              valor={textoFundo}
              onChange={(x) => {
                setTextoFundo(x)
                setErroFundo('')
              }}
              erro={erroFundo}
            />
            <div className="acoes">
              <button type="button" className="botao botao-contorno" onClick={onCancelar}>
                Cancelar
              </button>
              <button type="submit" className="botao botao-principal">
                Conferir
              </button>
            </div>
          </form>
        )}

        {etapa === 'resultado' && (
          <div className="form">
            <div className={`resultado ${sit.chave}`}>
              <span className="resultado-rotulo">
                {sit.chave === 'exato' && 'Caixa batendo certinho'}
                {sit.chave === 'sobra' && 'Sobra de caixa'}
                {sit.chave === 'falta' && 'Falta de caixa'}
              </span>
              {sit.chave !== 'exato' && <strong className="resultado-valor">{brl(Math.abs(diferenca))}</strong>}
            </div>
            <dl className="lista-def">
              <div>
                <dt>Esperado em gaveta</dt>
                <dd>{brl(esperado)}</dd>
              </div>
              <div>
                <dt>Contado em gaveta</dt>
                <dd>{brl(apuracao.contado)}</dd>
              </div>
            </dl>
            <p className="texto-suave">
              Ao confirmar o fechamento, o dia vai para o histórico e não poderá ser alterado. Um novo dia começa vazio.
            </p>
            <div className="acoes">
              <button type="button" className="botao botao-contorno" onClick={() => setEtapa('contagem')}>
                Recontar
              </button>
              <button type="button" className="botao botao-contorno" onClick={onCancelar}>
                Cancelar
              </button>
              <button
                type="button"
                className="botao botao-perigo"
                onClick={() => onEncerrar({ trocoInicial: apuracao.fundo, esperado, contado: apuracao.contado, diferenca })}
              >
                Confirmar fechamento
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
