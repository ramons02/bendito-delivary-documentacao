import { useState } from 'react'
import { brl, dataEHora, imprimir } from '../utils.js'
import AvisoWhatsApp from './AvisoWhatsApp.jsx'
import { linhasWhatsApp, useMarca } from '../marca.js'

function Cupom({ pedido }) {
  const marca = useMarca()
  return (
    <article className="cupom cupom-doc">
      <header className="cupom-topo">
        <strong className="cupom-marca">{marca.nome}</strong>
        <span>Marmitaria delivery</span>
      </header>
      <div className="cupom-linha-forte">
        <span>Pedido {pedido.numero}</span>
        <span>{dataEHora(pedido.criadoEm)}</span>
      </div>
      {pedido.cancelado && <p className="cupom-cancelado">Pedido cancelado</p>}
      <p className="cupom-cliente">
        Cliente: <strong>{pedido.cliente}</strong>
      </p>
      <ul className="cupom-itens">
        {pedido.itens.map((i) => (
          <li key={i.itemId}>
            <span className="cupom-item-nome">
              {i.qtd} x {i.nome}
            </span>
            <span>{brl(i.preco * i.qtd)}</span>
            <span className="cupom-item-unit">{brl(i.preco)} cada</span>
          </li>
        ))}
      </ul>
      <div className="cupom-total">
        <span>Total</span>
        <strong>{brl(pedido.total)}</strong>
      </div>
      <dl className="cupom-dados">
        <div>
          <dt>Canal</dt>
          <dd>{pedido.canal}</dd>
        </div>
        <div>
          <dt>Pagamento</dt>
          <dd>{pedido.pagamento}</dd>
        </div>
        {pedido.pagamento === 'Dinheiro' && pedido.recebido !== undefined && (
          <>
            <div>
              <dt>Recebido</dt>
              <dd>{brl(pedido.recebido)}</dd>
            </div>
            <div>
              <dt>Troco</dt>
              <dd>{brl(pedido.troco)}</dd>
            </div>
          </>
        )}
      </dl>
      {pedido.observacao && (
        <p className="cupom-obs">
          Observação: <strong>{pedido.observacao}</strong>
        </p>
      )}
      {linhasWhatsApp(marca).length > 0 && (
        <ul className="cupom-contatos">
          {linhasWhatsApp(marca).map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      )}
      <footer className="cupom-rodape">{marca.lema}</footer>
    </article>
  )
}

function Comanda({ pedido }) {
  return (
    <article className="cupom comanda cupom-doc">
      <header className="comanda-topo">
        <span>Cozinha</span>
        <strong className="comanda-numero">Pedido {pedido.numero}</strong>
      </header>
      {pedido.cancelado && <p className="cupom-cancelado">Pedido cancelado</p>}
      <div className="comanda-meta">
        <span>{dataEHora(pedido.criadoEm)}</span>
        <span>{pedido.canal}</span>
      </div>
      <p className="comanda-cliente">
        Cliente: <strong>{pedido.cliente}</strong>
      </p>
      <ul className="comanda-itens">
        {pedido.itens.map((i) => (
          <li key={i.itemId}>
            <span className="comanda-qtd">{i.qtd}</span>
            <span className="comanda-nome">{i.nome}</span>
          </li>
        ))}
      </ul>
      {pedido.observacao && (
        <div className="comanda-obs">
          <span>Observação</span>
          <strong>{pedido.observacao}</strong>
        </div>
      )}
    </article>
  )
}

export default function CupomPedido({ pedido, onFechar }) {
  const [modelo, setModelo] = useState('cupom')

  return (
    <div className="modal-fundo cupom-fundo" role="dialog" aria-modal="true" aria-label={`Pedido ${pedido.numero}`}>
      <div className="modal modal-cupom" data-modelo={modelo}>
        <div className="seletor seletor-cupom nao-imprimir" role="tablist" aria-label="Modelo de impressão">
          <button
            type="button"
            role="tab"
            aria-selected={modelo === 'cupom'}
            className={`seletor-item ${modelo === 'cupom' ? 'ativo venda' : ''}`}
            onClick={() => setModelo('cupom')}
          >
            Cupom
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={modelo === 'comanda'}
            className={`seletor-item ${modelo === 'comanda' ? 'ativo venda' : ''}`}
            onClick={() => setModelo('comanda')}
          >
            Comanda da cozinha
          </button>
        </div>
        <Cupom pedido={pedido} />
        <Comanda pedido={pedido} />
        {!pedido.cancelado && <AvisoWhatsApp pedido={pedido} />}
        <div className="acoes nao-imprimir">
          <button type="button" className="botao botao-contorno" onClick={onFechar}>
            Fechar
          </button>
          <button type="button" className="botao botao-contorno" onClick={() => imprimir('ambos')}>
            Imprimir cupom e comanda
          </button>
          <button type="button" className="botao botao-principal" onClick={() => imprimir('pedido')}>
            Imprimir
          </button>
        </div>
      </div>
    </div>
  )
}
