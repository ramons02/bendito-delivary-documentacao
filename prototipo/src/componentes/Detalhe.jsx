import { baixarCsv, brl, calcular, contagem, csvDetalhe, dataCurta, hora, imprimir, itensVendidos } from '../utils.js'
import ItensVendidos from './ItensVendidos.jsx'
import ListaMovimentos from './ListaMovimentos.jsx'
import { EtiquetaDiferenca } from './Historico.jsx'

export default function Detalhe({ caixa, onFechar }) {
  const r = calcular(caixa)
  const pedidos = caixa.pedidos || []
  const linhas = [
    ['Troco que estava na gaveta', brl(caixa.trocoInicial)],
    ['Vendas em dinheiro', brl(r.vendasDinheiro)],
    ['Recebimentos digitais', brl(r.digitais)],
    ['Total de entradas', brl(r.entradas)],
    ['Despesas', brl(r.despesas)],
    ['Sangrias', brl(r.sangrias)],
    ['Resultado do dia', brl(r.resultado)],
    ['Esperado em gaveta', brl(caixa.esperado)],
    ['Contado em gaveta', brl(caixa.contado)],
  ]

  return (
    <div className="modal-fundo modal-root" role="dialog" aria-modal="true" aria-label="Detalhe do caixa">
      <div className="modal modal-largo">
        <div className="modal-topo">
          <div>
            <h2 className="titulo-script">Vendas de {dataCurta(caixa.inicio)}</h2>
            <p className="texto-suave">
              Dia iniciado às {hora(caixa.inicio)} e fechado às {hora(caixa.fechamento)}
            </p>
          </div>
          <EtiquetaDiferenca diferenca={caixa.diferenca} />
        </div>

        <dl className="lista-def grade-def">
          {linhas.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        {pedidos.length > 0 && (
          <>
            <h3 className="titulo-secao">Itens vendidos</h3>
            <ItensVendidos itens={itensVendidos(caixa)} />
            <h3 className="titulo-secao titulo-espaco">Pedidos do dia</h3>
            <ul className="lista-pedidos pedidos-detalhe">
              {pedidos.map((p) => (
                <li key={p.id} className={`pedido-linha ${p.cancelado ? 'cancelado' : ''}`}>
                  <div className="pedido-num">Pedido {p.numero}</div>
                  <div className="pedido-corpo">
                    <strong>{p.cliente}</strong>
                    <span className="texto-suave pedido-meta">
                      {hora(p.criadoEm)} · {contagem(p.itens.reduce((s, i) => s + i.qtd, 0), 'item', 'itens')} · {p.pagamento}
                    </span>
                  </div>
                  <div className="pedido-valor">
                    {brl(p.total)}
                    {p.cancelado && <span className="etiqueta estorno">Cancelado</span>}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        <h3 className="titulo-secao titulo-espaco">Movimentações</h3>
        <ListaMovimentos movs={caixa.movs} />

        <div className="acoes nao-imprimir">
          <button type="button" className="botao botao-contorno" onClick={onFechar}>
            Voltar ao histórico
          </button>
          <button
            type="button"
            className="botao botao-contorno"
            onClick={() => baixarCsv(`caixa-${dataCurta(caixa.inicio).replace(/\//g, '-')}.csv`, csvDetalhe(caixa))}
          >
            Exportar CSV
          </button>
          <button type="button" className="botao botao-principal" onClick={() => imprimir('detalhe')}>
            Imprimir
          </button>
        </div>
      </div>
    </div>
  )
}
