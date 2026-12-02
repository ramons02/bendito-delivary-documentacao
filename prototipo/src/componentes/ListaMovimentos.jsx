import { useState } from 'react'
import { brl, dataEHora, hora } from '../utils.js'

export default function ListaMovimentos({ movs, onEstornar }) {
  const [pendente, setPendente] = useState(null)

  if (movs.length === 0) {
    return <p className="vazio-bloco">Ainda não houve lançamentos neste dia.</p>
  }

  return (
    <ul className="movs">
      {movs.map((m) => {
        const detalhe =
          m.tipo === 'venda' ? `${m.canal} · ${m.pagamento}` : `${m.categoria} · ${m.origem}`
        return (
          <li key={m.id} className={`mov ${m.tipo} ${m.estornada ? 'estornada' : ''}`}>
            <div className="mov-hora">{hora(m.criadaEm)}</div>
            <div className="mov-corpo">
              <div className="mov-titulo">
                <span className={`etiqueta ${m.tipo}`}>{m.tipo === 'venda' ? 'Venda' : 'Saída'}</span>
                {m.estornada && <span className="etiqueta estorno">Estornada</span>}
              </div>
              <div className="mov-detalhe">{detalhe}</div>
              {m.descricao && <div className="mov-desc">{m.descricao}</div>}
              {m.estornada && m.estornadaEm && <div className="mov-desc">Estornada em {dataEHora(m.estornadaEm)}</div>}
              {m.tipo === 'venda' && m.pagamento === 'Dinheiro' && m.troco > 0 && (
                <div className="mov-desc">
                  Recebido {brl(m.recebido)}, troco {brl(m.troco)}
                </div>
              )}
            </div>
            <div className="mov-lado">
              <div className="mov-valor">
                {m.tipo === 'saida' ? 'Saiu ' : ''}
                {brl(m.valor)}
              </div>
              {onEstornar && !m.estornada &&
                (pendente === m.id ? (
                  <div className="confirma">
                    <button
                      type="button"
                      className="botao botao-mini botao-perigo"
                      onClick={() => {
                        onEstornar(m.id)
                        setPendente(null)
                      }}
                    >
                      Confirmar estorno
                    </button>
                    <button type="button" className="botao botao-mini botao-link" onClick={() => setPendente(null)}>
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button type="button" className="botao botao-mini botao-contorno" onClick={() => setPendente(m.id)}>
                    Estornar
                  </button>
                ))}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
