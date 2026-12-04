import { useEffect, useState } from 'react'
import { caixasDeExemplo, cardapioDeExemplo, novoId } from './dados.js'
import { arred } from './utils.js'
import Cabecalho from './componentes/Cabecalho.jsx'
import CaixaDoDia from './componentes/CaixaDoDia.jsx'
import Historico from './componentes/Historico.jsx'
import Pedidos from './componentes/Pedidos.jsx'
import Cardapio from './componentes/Cardapio.jsx'
import Inicio from './componentes/Inicio.jsx'
import Login from './componentes/Login.jsx'
import Configuracao from './componentes/Configuracao.jsx'
import { gravarContas, lerContas } from './contas.js'
import { MarcaContexto, aplicarCor, gravarMarca, lerMarca, restaurarMarca } from './marca.js'

const CHAVE = 'bendito-fogao-caixa'
const CHAVE_SESSAO = 'bendito-fogao-sessao'

const VALIDADE_SESSAO_MS = 8 * 60 * 60 * 1000

function lerSessao() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_SESSAO))
  } catch {
    return null
  }
}

// A sessão guarda a conta que entrou; sessões antigas, só com o usuário, são achadas por ele.
const contaDaSessao = (s, contas) =>
  s ? contas.find((c) => (s.contaId ? c.id === s.contaId : c.usuario === s.usuario)) : undefined

// A sessão só vale com a conta ativa (spec 024).
function sessaoAtiva() {
  const s = lerSessao()
  if (!s || !(s.ate > Date.now())) return false
  return Boolean(contaDaSessao(s, lerContas())?.ativa)
}

// Dados guardados por versões anteriores usavam outros nomes para os mesmos campos.
function migrar(d) {
  const dia = d.dia || d.turno
  const ajustar = (x) => {
    if (!x) return x
    const { abertura, fundoTroco, ...resto } = x
    return { ...resto, inicio: x.inicio ?? abertura, trocoInicial: x.trocoInicial ?? fundoTroco ?? 0, pedidos: x.pedidos || [] }
  }
  return { dia: ajustar(dia), historico: (d.historico || []).map(ajustar), cardapio: d.cardapio || cardapioDeExemplo() }
}

const novoDia = () => ({ id: novoId(), inicio: new Date().toISOString(), trocoInicial: 0, movs: [], pedidos: [] })

function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE)
    if (bruto) {
      const d = migrar(JSON.parse(bruto))
      return { dia: d.dia || novoDia(), historico: d.historico, cardapio: d.cardapio }
    }
  } catch {
    // sem acesso ao armazenamento, segue com os dados de exemplo
  }
  return { dia: novoDia(), historico: caixasDeExemplo(), cardapio: cardapioDeExemplo() }
}

export default function App() {
  const [dados, setDados] = useState(carregar)
  const [aba, setAba] = useState('caixa')
  const [tela, setTela] = useState(() => (sessaoAtiva() ? 'sistema' : 'inicio'))
  const [sessao, setSessao] = useState(lerSessao)
  const [contas, setContas] = useState(lerContas)
  const [marca, setMarca] = useState(lerMarca)
  const { dia, historico, cardapio } = dados

  // A cor escolhida troca os dois tons da cor de ação, e o nome vai para o título da aba (spec 024).
  useEffect(() => {
    aplicarCor(marca)
    document.title = `${marca.nome} Caixa`
  }, [marca])

  const salvarContas = (novas) => {
    gravarContas(novas)
    setContas(novas)
  }

  const gravarSessao = (s) => {
    try {
      localStorage.setItem(CHAVE_SESSAO, JSON.stringify(s))
    } catch {
      // a sessão vale só enquanto a página estiver aberta
    }
    setSessao(s)
  }

  const mudarMarca = (nova) => {
    if (nova) gravarMarca(nova)
    setMarca(nova || restaurarMarca())
  }

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(dados))
    } catch {
      // o protótipo continua funcionando só em memória
    }
  }, [dados])

  // a sessão expira depois de 8 horas, sem perder o dia em andamento
  useEffect(() => {
    if (tela !== 'sistema') return undefined
    const id = setInterval(() => {
      if (!sessaoAtiva()) setTela('inicio')
    }, 30000)
    return () => clearInterval(id)
  }, [tela])

  const lancar = (mov) =>
    setDados((d) => ({
      ...d,
      dia: {
        ...d.dia,
        movs: [
          { ...mov, id: novoId(), criadaEm: new Date().toISOString(), estornada: false },
          ...d.dia.movs,
        ],
      },
    }))

  const estornar = (id) => {
    const agora = new Date().toISOString()
    setDados((d) => ({
      ...d,
      dia: {
        ...d.dia,
        movs: d.dia.movs.map((m) => (m.id === id ? { ...m, estornada: true, estornadaEm: agora } : m)),
        pedidos: d.dia.pedidos.map((p) => (p.vendaId === id ? { ...p, cancelado: true, canceladoEm: agora } : p)),
      },
    }))
  }

  const registrarPedido = ({ cliente, telefone, itens, observacao, canal, pagamento, recebido, troco }) => {
    const agora = new Date().toISOString()
    const total = arred(itens.reduce((s, i) => s + i.preco * i.qtd, 0))
    const numero = Math.max(0, ...dia.pedidos.map((p) => p.numero)) + 1
    const pedido = {
      id: novoId(),
      numero,
      criadoEm: agora,
      cliente,
      ...(telefone ? { telefone } : {}),
      itens,
      observacao,
      canal,
      pagamento,
      total,
      ...(pagamento === 'Dinheiro' ? { recebido, troco } : {}),
      vendaId: novoId(),
      cancelado: false,
    }
    const venda = {
      id: pedido.vendaId,
      tipo: 'venda',
      valor: total,
      canal,
      pagamento,
      descricao: `Pedido ${numero}, ${cliente}`,
      criadaEm: agora,
      estornada: false,
      pedidoId: pedido.id,
      ...(pagamento === 'Dinheiro' ? { recebido, troco } : {}),
    }
    setDados((d) => ({
      ...d,
      dia: { ...d.dia, pedidos: [pedido, ...d.dia.pedidos], movs: [venda, ...d.dia.movs] },
    }))
    return pedido
  }

  const salvarItem = ({ id, nome, preco }) =>
    setDados((d) => ({
      ...d,
      cardapio: id
        ? d.cardapio.map((i) => (i.id === id ? { ...i, nome, preco } : i))
        : [...d.cardapio, { id: novoId(), nome, preco, ativo: true }],
    }))

  const alternarItem = (id) =>
    setDados((d) => ({ ...d, cardapio: d.cardapio.map((i) => (i.id === id ? { ...i, ativo: !i.ativo } : i)) }))

  const encerrar = ({ trocoInicial, esperado, contado, diferenca }) =>
    setDados((d) => ({
      ...d,
      dia: novoDia(),
      historico: [
        {
          ...d.dia,
          trocoInicial,
          fechamento: new Date().toISOString(),
          esperado,
          contado,
          diferenca,
        },
        ...d.historico,
      ],
    }))

  const entrar = (conta) => {
    gravarSessao({ contaId: conta.id, usuario: conta.usuario, ate: Date.now() + VALIDADE_SESSAO_MS })
    setContas(lerContas())
    setAba('caixa')
    setTela('sistema')
  }

  const sair = () => {
    try {
      localStorage.removeItem(CHAVE_SESSAO)
    } catch {
      // nada a limpar
    }
    setTela('inicio')
  }

  const contaAtual = contaDaSessao(sessao, contas)

  let conteudo
  if (tela === 'inicio') conteudo = <Inicio onEntrar={() => setTela('login')} />
  else if (tela === 'login') conteudo = <Login onEntrar={entrar} onVoltar={() => setTela('inicio')} />
  else conteudo = (
    <div className="app">
      <Cabecalho aba={aba} onAba={setAba} onSair={sair} />
      <main className="app-main">
        {aba === 'caixa' && (
          <CaixaDoDia dia={dia} onLancar={lancar} onEstornar={estornar} onEncerrar={encerrar} />
        )}
        {aba === 'pedidos' && (
          <Pedidos dia={dia} cardapio={cardapio} onRegistrar={registrarPedido} onCancelar={estornar} />
        )}
        {aba === 'cardapio' && <Cardapio cardapio={cardapio} onSalvar={salvarItem} onAlternar={alternarItem} />}
        {aba === 'historico' && <Historico caixas={historico} />}
        {aba === 'configuracao' && contaAtual && (
          <Configuracao
            conta={contaAtual}
            contas={contas}
            onSalvarContas={salvarContas}
            onUsuarioAlterado={(c) => gravarSessao({ ...sessao, contaId: c.id, usuario: c.usuario })}
            marca={marca}
            onMarca={mudarMarca}
          />
        )}
      </main>
    </div>
  )

  return <MarcaContexto.Provider value={marca}>{conteudo}</MarcaContexto.Provider>
}
