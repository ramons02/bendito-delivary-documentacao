import { useState } from 'react'
import { brl, linkWhatsApp, parseValor, textoCardapio } from '../utils.js'
import BotaoCopiar from './BotaoCopiar.jsx'
import CampoValor from './CampoValor.jsx'
import { useMarca } from '../marca.js'

const igual = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

export default function Cardapio({ cardapio, onSalvar, onAlternar }) {
  const marca = useMarca()
  const [nome, setNome] = useState('')
  const [preco, setPreco] = useState('')
  const [erros, setErros] = useState({})
  const [editando, setEditando] = useState(null)
  const [edNome, setEdNome] = useState('')
  const [edPreco, setEdPreco] = useState('')
  const [edErros, setEdErros] = useState({})
  const temAtivo = cardapio.some((i) => i.ativo)

  const validar = (n, p, idAtual) => {
    const novos = {}
    const v = parseValor(p)
    if (!n.trim()) novos.nome = 'Informe o nome do item.'
    else if (cardapio.some((i) => i.id !== idAtual && igual(i.nome, n))) novos.nome = 'Já existe um item com esse nome.'
    if (Number.isNaN(v) || v <= 0) novos.preco = 'Informe um preço maior que zero.'
    return { novos, v }
  }

  const adicionar = (e) => {
    e.preventDefault()
    const { novos, v } = validar(nome, preco, null)
    setErros(novos)
    if (Object.keys(novos).length) return
    onSalvar({ nome: nome.trim(), preco: v })
    setNome('')
    setPreco('')
  }

  const abrirEdicao = (item) => {
    setEditando(item.id)
    setEdNome(item.nome)
    setEdPreco(String(item.preco).replace('.', ','))
    setEdErros({})
  }

  const salvarEdicao = () => {
    const { novos, v } = validar(edNome, edPreco, editando)
    setEdErros(novos)
    if (Object.keys(novos).length) return
    onSalvar({ id: editando, nome: edNome.trim(), preco: v })
    setEditando(null)
  }

  const ordenado = [...cardapio].sort((a, b) => Number(b.ativo) - Number(a.ativo) || a.nome.localeCompare(b.nome, 'pt-BR'))

  return (
    <div className="duas-colunas">
      <form className="cartao form" onSubmit={adicionar} noValidate>
        <h2 className="titulo-secao">Novo item do cardápio</h2>
        <div className={`campo ${erros.nome ? 'com-erro' : ''}`}>
          <label htmlFor="item-nome">Nome do item</label>
          <input
            id="item-nome"
            className="texto"
            maxLength={60}
            placeholder="Ex.: Marmita grande"
            value={nome}
            onChange={(e) => {
              setNome(e.target.value)
              setErros((x) => ({ ...x, nome: '' }))
            }}
          />
          {erros.nome && <p className="erro">{erros.nome}</p>}
        </div>
        <CampoValor
          id="item-preco"
          rotulo="Preço"
          valor={preco}
          onChange={(x) => {
            setPreco(x)
            setErros((e) => ({ ...e, preco: '' }))
          }}
          erro={erros.preco}
        />
        <button type="submit" className="botao botao-principal botao-grande">
          Adicionar ao cardápio
        </button>
      </form>

      <section className="cartao">
        <h2 className="titulo-secao">Itens do cardápio</h2>
        {cardapio.length === 0 ? (
          <p className="vazio-bloco">O cardápio está vazio. Cadastre o primeiro item.</p>
        ) : (
          <ul className="itens-cardapio">
            {ordenado.map((i) => (
              <li key={i.id} className={`item-cardapio ${i.ativo ? '' : 'inativo'}`}>
                {editando === i.id ? (
                  <div className="item-edicao">
                    <div className={`campo ${edErros.nome ? 'com-erro' : ''}`}>
                      <label htmlFor={`ed-nome-${i.id}`}>Nome</label>
                      <input
                        id={`ed-nome-${i.id}`}
                        className="texto"
                        maxLength={60}
                        value={edNome}
                        onChange={(e) => setEdNome(e.target.value)}
                      />
                      {edErros.nome && <p className="erro">{edErros.nome}</p>}
                    </div>
                    <CampoValor
                      id={`ed-preco-${i.id}`}
                      rotulo="Preço"
                      valor={edPreco}
                      onChange={setEdPreco}
                      erro={edErros.preco}
                    />
                    <div className="acoes">
                      <button type="button" className="botao botao-mini botao-contorno" onClick={() => setEditando(null)}>
                        Cancelar
                      </button>
                      <button type="button" className="botao botao-mini botao-principal" onClick={salvarEdicao}>
                        Salvar
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="item-info">
                      <strong>{i.nome}</strong>
                      <span>{brl(i.preco)}</span>
                      {!i.ativo && <span className="etiqueta estorno">Inativo</span>}
                    </div>
                    <div className="item-acoes">
                      <button type="button" className="botao botao-mini botao-contorno" onClick={() => abrirEdicao(i)}>
                        Editar
                      </button>
                      <button type="button" className="botao botao-mini botao-contorno" onClick={() => onAlternar(i.id)}>
                        {i.ativo ? 'Inativar' : 'Reativar'}
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="cartao whats-cardapio">
        <h2 className="titulo-secao">Cardápio para enviar</h2>
        <p className="texto-suave">Lista só os itens ativos, com preço, pronta para colar na conversa ou no status do WhatsApp.</p>
        <pre className="whats-previa">{textoCardapio(cardapio, marca)}</pre>
        <div className="whats-acoes">
          {/* Sem item ativo, o link fica sem endereço: não abre nada nem pelo teclado e sai da tabulação (spec 023). */}
          <a
            className={`botao botao-mini botao-principal ${temAtivo ? '' : 'desativado'}`}
            {...(temAtivo
              ? { href: linkWhatsApp('', textoCardapio(cardapio, marca)), target: '_blank', rel: 'noopener noreferrer' }
              : { role: 'link', 'aria-disabled': 'true' })}
          >
            Abrir no WhatsApp
          </a>
          <BotaoCopiar texto={textoCardapio(cardapio, marca)} rotulo="Copiar cardápio" />
        </div>
      </section>
    </div>
  )
}
