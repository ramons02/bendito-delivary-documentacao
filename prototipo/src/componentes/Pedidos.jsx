import { useMemo, useState } from 'react'
import { CANAIS, PAGAMENTOS } from '../dados.js'
import { arred, brl, contagem, hora, itensVendidos, parseValor, soDigitos, telefoneValido } from '../utils.js'
import BlocoTroco from './BlocoTroco.jsx'
import CupomPedido from './CupomPedido.jsx'
import ItensVendidos from './ItensVendidos.jsx'
import Opcoes from './Opcoes.jsx'

const normalizar = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function Pedidos({ dia, cardapio, onRegistrar, onCancelar }) {
  const [busca, setBusca] = useState('')
  const [linhas, setLinhas] = useState([])
  const [cliente, setCliente] = useState('')
  const [telefone, setTelefone] = useState('')
  const [observacao, setObservacao] = useState('')
  const [canal, setCanal] = useState('')
  const [pagamento, setPagamento] = useState('')
  const [recebido, setRecebido] = useState('')
  const [erros, setErros] = useState({})
  const [aberto, setAberto] = useState(null)
  const [pendente, setPendente] = useState(null)

  const ativos = useMemo(
    () => cardapio.filter((i) => i.ativo && normalizar(i.nome).includes(normalizar(busca.trim()))),
    [cardapio, busca]
  )

  const itens = linhas
    .map((l) => {
      const item = cardapio.find((i) => i.id === l.itemId)
      return item ? { itemId: item.id, nome: item.nome, preco: item.preco, qtd: l.qtd } : null
    })
    .filter(Boolean)
  const total = arred(itens.reduce((s, i) => s + i.preco * i.qtd, 0))
  const emDinheiro = pagamento === 'Dinheiro'

  const limpaErro = (campo) => setErros((e) => ({ ...e, [campo]: '' }))

  const adicionar = (id) => {
    limpaErro('itens')
    setLinhas((ls) =>
      ls.some((l) => l.itemId === id) ? ls.map((l) => (l.itemId === id ? { ...l, qtd: l.qtd + 1 } : l)) : [...ls, { itemId: id, qtd: 1 }]
    )
  }

  const mudarQtd = (id, delta) =>
    setLinhas((ls) => ls.map((l) => (l.itemId === id ? { ...l, qtd: l.qtd + delta } : l)).filter((l) => l.qtd > 0))

  const remover = (id) => setLinhas((ls) => ls.filter((l) => l.itemId !== id))

  const limpar = () => {
    setLinhas([])
    setCliente('')
    setTelefone('')
    setObservacao('')
    setCanal('')
    setPagamento('')
    setRecebido('')
    setErros({})
    setBusca('')
  }

  const registrar = (e) => {
    e.preventDefault()
    const novos = {}
    const r = parseValor(recebido)
    if (!cliente.trim()) novos.cliente = 'Informe o nome do cliente.'
    if (telefone.trim() && !telefoneValido(telefone)) novos.telefone = 'Informe o telefone com DDD, 10 ou 11 números.'
    if (itens.length === 0) novos.itens = 'Adicione ao menos um item ao pedido.'
    if (!canal) novos.canal = 'Escolha o canal de venda.'
    if (!pagamento) novos.pagamento = 'Escolha a forma de pagamento.'
    if (emDinheiro && total > 0) {
      if (Number.isNaN(r)) novos.recebido = 'Informe quanto o cliente entregou, em reais.'
      else if (r < total) novos.recebido = 'O valor recebido é menor que o total do pedido.'
    }
    setErros(novos)
    if (Object.keys(novos).length) return
    const pedido = onRegistrar({
      cliente: cliente.trim(),
      telefone: soDigitos(telefone),
      itens,
      observacao: observacao.trim(),
      canal,
      pagamento,
      recebido: r,
      troco: arred(r - total),
    })
    limpar()
    setAberto(pedido.id)
  }

  const pedidoAberto = dia.pedidos.find((p) => p.id === aberto)

  return (
    <section className="pedidos-tela">
      <div className="duas-colunas pedidos-colunas">
        <div className="cartao">
          <h2 className="titulo-secao">Itens do cardápio</h2>
          <div className="campo">
            <label htmlFor="busca-item">Buscar item</label>
            <input
              id="busca-item"
              className="texto"
              placeholder="Digite parte do nome"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          {cardapio.filter((i) => i.ativo).length === 0 ? (
            <p className="vazio-bloco">Não há itens ativos. Cadastre itens na aba Cardápio.</p>
          ) : ativos.length === 0 ? (
            <p className="vazio-bloco">Nenhum item combina com a busca.</p>
          ) : (
            <ul className="grade-itens">
              {ativos.map((i) => (
                <li key={i.id}>
                  <button type="button" className="botao-item" onClick={() => adicionar(i.id)}>
                    <span className="botao-item-nome">{i.nome}</span>
                    <span className="botao-item-preco">{brl(i.preco)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form className="cartao form" onSubmit={registrar} noValidate>
          <h2 className="titulo-secao">Pedido atual</h2>

          <div className={`campo ${erros.cliente ? 'com-erro' : ''}`}>
            <label htmlFor="pedido-cliente">Nome do cliente</label>
            <input
              id="pedido-cliente"
              className="texto"
              maxLength={60}
              placeholder="Ex.: Maria"
              value={cliente}
              onChange={(e) => {
                setCliente(e.target.value)
                limpaErro('cliente')
              }}
            />
            {erros.cliente && <p className="erro">{erros.cliente}</p>}
          </div>

          <div className={`campo ${erros.telefone ? 'com-erro' : ''}`}>
            <label htmlFor="pedido-telefone">Telefone com DDD (opcional)</label>
            <input
              id="pedido-telefone"
              className="texto"
              type="tel"
              inputMode="tel"
              maxLength={16}
              placeholder="Ex.: (91) 98888-7777"
              value={telefone}
              onChange={(e) => {
                setTelefone(e.target.value)
                limpaErro('telefone')
              }}
            />
            {erros.telefone && <p className="erro">{erros.telefone}</p>}
          </div>

          <div className={`campo ${erros.itens ? 'com-erro' : ''}`}>
            <span className="rotulo">Itens</span>
            {itens.length === 0 ? (
              <p className="texto-suave vazio-linha">Toque em um item do cardápio para adicionar.</p>
            ) : (
              <ul className="linhas-pedido">
                {itens.map((i) => (
                  <li key={i.itemId} className="linha-pedido">
                    <div className="linha-nome">
                      <strong>{i.nome}</strong>
                      <span>{brl(i.preco)} cada</span>
                    </div>
                    <div className="qtd">
                      <button type="button" aria-label={`Diminuir ${i.nome}`} onClick={() => mudarQtd(i.itemId, -1)}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M6 12h12" />
                        </svg>
                      </button>
                      <span aria-label={`Quantidade de ${i.nome}`}>{i.qtd}</span>
                      <button type="button" aria-label={`Aumentar ${i.nome}`} onClick={() => mudarQtd(i.itemId, 1)}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M6 12h12M12 6v12" />
                        </svg>
                      </button>
                    </div>
                    <div className="linha-subtotal">{brl(i.preco * i.qtd)}</div>
                    <button type="button" className="remover" aria-label={`Remover ${i.nome}`} onClick={() => remover(i.itemId)}>
                      Remover
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {erros.itens && <p className="erro">{erros.itens}</p>}
          </div>

          <div className="total-pedido">
            <span>Total do pedido</span>
            <strong>{brl(total)}</strong>
          </div>

          <Opcoes
            rotulo="Canal de venda"
            opcoes={CANAIS}
            valor={canal}
            onChange={(x) => {
              setCanal(x)
              limpaErro('canal')
            }}
            erro={erros.canal}
          />
          <Opcoes
            rotulo="Forma de pagamento"
            opcoes={PAGAMENTOS}
            valor={pagamento}
            onChange={(x) => {
              setPagamento(x)
              if (x !== 'Dinheiro') setRecebido('')
              setErros((e) => ({ ...e, pagamento: '', recebido: '' }))
            }}
            erro={erros.pagamento}
          />
          {emDinheiro && (
            <BlocoTroco
              id="pedido-recebido"
              total={total}
              recebido={recebido}
              onRecebido={(x) => {
                setRecebido(x)
                limpaErro('recebido')
              }}
              erro={erros.recebido}
            />
          )}

          <div className="campo">
            <label htmlFor="pedido-obs">Observação (opcional)</label>
            <input
              id="pedido-obs"
              className="texto"
              maxLength={100}
              placeholder="Ex.: sem pimenta"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
            />
          </div>

          <div className="acoes acoes-pedido">
            <button type="button" className="botao botao-contorno" onClick={limpar}>
              Limpar pedido
            </button>
            <button type="submit" className="botao botao-principal">
              Registrar pedido
            </button>
          </div>
        </form>
      </div>

      <section className="cartao">
        <h2 className="titulo-secao">Pedidos de hoje</h2>
        {dia.pedidos.length === 0 ? (
          <p className="vazio-bloco">Ainda não houve pedidos hoje.</p>
        ) : (
          <ul className="lista-pedidos">
            {dia.pedidos.map((p) => (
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
                <div className="pedido-acoes">
                  <button type="button" className="botao botao-mini botao-contorno" onClick={() => setAberto(p.id)}>
                    Reimprimir
                  </button>
                  {!p.cancelado && (
                    <button type="button" className="botao botao-mini botao-contorno" onClick={() => setAberto(p.id)}>
                      WhatsApp
                    </button>
                  )}
                  {!p.cancelado &&
                    (pendente === p.id ? (
                      <>
                        <button
                          type="button"
                          className="botao botao-mini botao-perigo"
                          onClick={() => {
                            onCancelar(p.vendaId)
                            setPendente(null)
                          }}
                        >
                          Confirmar cancelamento
                        </button>
                        <button type="button" className="botao botao-mini botao-link" onClick={() => setPendente(null)}>
                          Voltar
                        </button>
                      </>
                    ) : (
                      <button type="button" className="botao botao-mini botao-contorno" onClick={() => setPendente(p.id)}>
                        Cancelar pedido
                      </button>
                    ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="cartao">
        <h2 className="titulo-secao">Itens vendidos hoje</h2>
        <ItensVendidos itens={itensVendidos(dia)} />
      </section>

      {pedidoAberto && <CupomPedido pedido={pedidoAberto} onFechar={() => setAberto(null)} />}
    </section>
  )
}
