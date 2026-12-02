import { useMemo, useState } from 'react'
import {
  baixarCsv,
  brl,
  calcular,
  csvHistorico,
  dataCurta,
  dataIso,
  hora,
  imprimir,
  situacaoDiferenca,
  totaisPeriodo,
} from '../utils.js'
import Detalhe from './Detalhe.jsx'

export function EtiquetaDiferenca({ diferenca }) {
  const s = situacaoDiferenca(diferenca)
  return (
    <span className={`etiqueta dif-${s.chave}`}>
      {s.chave === 'exato' ? 'Exato' : `${s.rotulo} de ${brl(Math.abs(diferenca))}`}
    </span>
  )
}

export default function Historico({ caixas }) {
  const [de, setDe] = useState('')
  const [ate, setAte] = useState('')
  const [aberto, setAberto] = useState(null)

  const filtrados = useMemo(
    () =>
      caixas
        .filter((c) => {
          const d = dataIso(c.inicio)
          return (!de || d >= de) && (!ate || d <= ate)
        })
        .sort((a, b) => new Date(b.inicio) - new Date(a.inicio)),
    [caixas, de, ate]
  )

  const selecionado = caixas.find((c) => c.id === aberto)
  const totais = totaisPeriodo(filtrados)

  const aplicar = (tipo) => {
    const hoje = new Date()
    if (tipo === 'tudo') {
      setDe('')
      setAte('')
    } else if (tipo === 'semana') {
      const ini = new Date(hoje)
      ini.setDate(ini.getDate() - 6)
      setDe(dataIso(ini.toISOString()))
      setAte(dataIso(hoje.toISOString()))
    } else {
      setDe(dataIso(new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString()))
      setAte(dataIso(new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).toISOString()))
    }
  }

  return (
    <section className="historico">
      <div className="cartao historico-topo nao-imprimir">
        <div className="filtros">
          <div className="campo">
            <label htmlFor="filtro-de">De</label>
            <input id="filtro-de" className="texto" type="date" value={de} onChange={(e) => setDe(e.target.value)} />
          </div>
          <div className="campo">
            <label htmlFor="filtro-ate">Até</label>
            <input id="filtro-ate" className="texto" type="date" value={ate} onChange={(e) => setAte(e.target.value)} />
          </div>
          {(de || ate) && (
            <button
              type="button"
              className="botao botao-link"
              onClick={() => {
                setDe('')
                setAte('')
              }}
            >
              Limpar filtro
            </button>
          )}
        </div>
        <div className="atalhos atalhos-periodo">
          <button type="button" className="atalho" onClick={() => aplicar('semana')}>
            Últimos 7 dias
          </button>
          <button type="button" className="atalho" onClick={() => aplicar('mes')}>
            Este mês
          </button>
          <button type="button" className="atalho" onClick={() => aplicar('tudo')}>
            Tudo
          </button>
        </div>
        <div className="acoes">
          <button
            type="button"
            className="botao botao-contorno"
            disabled={filtrados.length === 0}
            onClick={() => baixarCsv('caixas-bendito-fogao.csv', csvHistorico(filtrados))}
          >
            Exportar CSV
          </button>
          <button
            type="button"
            className="botao botao-contorno"
            disabled={filtrados.length === 0}
            onClick={() => imprimir('lista')}
          >
            Imprimir
          </button>
        </div>
      </div>

      <div className="cartao resumo-periodo">
        <h2 className="titulo-secao">{de || ate ? 'Totais do período escolhido' : 'Totais de todo o histórico'}</h2>
        <dl className="resumo-grade">
          <div>
            <dt>Dias</dt>
            <dd>{totais.dias}</dd>
          </div>
          <div>
            <dt>Entradas</dt>
            <dd className="positivo">{brl(totais.entradas)}</dd>
          </div>
          <div>
            <dt>Despesas</dt>
            <dd className="negativo">{brl(totais.despesas)}</dd>
          </div>
          <div>
            <dt>Sangrias</dt>
            <dd>{brl(totais.sangrias)}</dd>
          </div>
          <div>
            <dt>Resultado</dt>
            <dd className={totais.resultado < 0 ? 'negativo' : 'positivo'}>{brl(totais.resultado)}</dd>
          </div>
        </dl>
      </div>

      <div className="cartao">
        <h2 className="titulo-secao">Dias encerrados</h2>
        {caixas.length === 0 && <p className="vazio-bloco">O histórico ainda está vazio.</p>}
        {caixas.length > 0 && filtrados.length === 0 && (
          <p className="vazio-bloco">Não há dias encerrados no período escolhido.</p>
        )}
        {filtrados.length > 0 && (
          <div className="tabela-rolagem">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Início</th>
                  <th>Fechamento</th>
                  <th className="num">Lançamentos</th>
                  <th className="num">Entradas</th>
                  <th className="num">Despesas</th>
                  <th className="num">Resultado do dia</th>
                  <th>Diferença do caixa</th>
                  <th className="nao-imprimir" />
                </tr>
              </thead>
              <tbody>
                {filtrados.map((c) => {
                  const r = calcular(c)
                  return (
                    <tr key={c.id}>
                      <td>{dataCurta(c.inicio)}</td>
                      <td>{hora(c.inicio)}</td>
                      <td>{hora(c.fechamento)}</td>
                      <td className="num">{c.movs.length}</td>
                      <td className="num">{brl(r.entradas)}</td>
                      <td className="num">{brl(r.despesas)}</td>
                      <td className="num">{brl(r.resultado)}</td>
                      <td>
                        <EtiquetaDiferenca diferenca={c.diferenca} />
                      </td>
                      <td className="nao-imprimir">
                        <button type="button" className="botao botao-mini botao-contorno" onClick={() => setAberto(c.id)}>
                          Ver detalhes
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selecionado && <Detalhe caixa={selecionado} onFechar={() => setAberto(null)} />}
    </section>
  )
}
