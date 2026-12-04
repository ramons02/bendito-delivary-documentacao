const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

import { MARCA_PADRAO } from './marca.js'

export const brl = (n) => moeda.format(n || 0)

export const arred = (n) => Math.round((n + Number.EPSILON) * 100) / 100

export const dataHora = (iso) =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

export const dataCurta = (iso) => new Date(iso).toLocaleDateString('pt-BR')

export const hora = (iso) =>
  new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

// Data e hora no formato da tela e do CSV: "dd/mm/aaaa às hh:mm" (specs 007 e 011).
export const dataEHora = (iso) => `${dataCurta(iso)} às ${hora(iso)}`

// Singular ou plural pela quantidade: "1 dia", "3 dias" (Artigo IV).
export const contagem = (n, singular, plural) => `${n} ${n === 1 ? singular : plural}`

export const dataIso = (iso) => {
  const d = new Date(iso)
  const p = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// Converte o texto digitado ("12,50", "1.234,50", "12.5") em número. Retorna NaN se inválido.
export function parseValor(texto) {
  if (texto === null || texto === undefined) return NaN
  let t = String(texto).trim().replace(/[^\d.,]/g, '')
  if (!t) return NaN
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.')
  const n = Number(t)
  return Number.isFinite(n) ? arred(n) : NaN
}

export const FORMAS_DIGITAIS = [
  'PIX',
  'Cartão de Crédito',
  'Cartão de Débito',
  'Voucher/VR',
  'Pago Online no App',
]

export function calcular(dia) {
  const ativos = dia.movs.filter((m) => !m.estornada)
  const vendas = ativos.filter((m) => m.tipo === 'venda')
  const saidas = ativos.filter((m) => m.tipo === 'saida')
  const soma = (lista) => arred(lista.reduce((s, m) => s + m.valor, 0))

  const vendasDinheiro = soma(vendas.filter((m) => m.pagamento === 'Dinheiro'))
  const digitais = soma(vendas.filter((m) => m.pagamento !== 'Dinheiro'))
  const saidasGaveta = soma(saidas.filter((m) => m.origem === 'Dinheiro da gaveta'))
  const sangrias = soma(saidas.filter((m) => m.categoria === 'Sangria'))
  const despesas = soma(saidas.filter((m) => m.categoria !== 'Sangria'))
  const entradas = soma(vendas)

  const porForma = FORMAS_DIGITAIS.map((forma) => ({
    forma,
    total: soma(vendas.filter((m) => m.pagamento === forma)),
  }))

  return {
    vendasDinheiro,
    digitais,
    porForma,
    saidasGaveta,
    entradas,
    despesas,
    sangrias,
    resultado: arred(entradas - despesas),
    gaveta: arred(vendasDinheiro - saidasGaveta),
  }
}

// Valor esperado em gaveta no fechamento: o dinheiro em gaveta mais o troco que já estava na gaveta (Art. VIII).
export function esperadoEmGaveta(dia, trocoInicial = 0) {
  return arred(calcular(dia).gaveta + trocoInicial)
}

// Soma os totais de vários dias encerrados.
export function totaisPeriodo(dias) {
  return dias.reduce(
    (t, d) => {
      const r = calcular(d)
      return {
        dias: t.dias + 1,
        entradas: arred(t.entradas + r.entradas),
        despesas: arred(t.despesas + r.despesas),
        sangrias: arred(t.sangrias + r.sangrias),
        resultado: arred(t.resultado + r.resultado),
      }
    },
    { dias: 0, entradas: 0, despesas: 0, sangrias: 0, resultado: 0 }
  )
}

// Relação de itens vendidos nos pedidos não cancelados do dia, da maior quantidade para a menor.
export function itensVendidos(dia) {
  const mapa = new Map()
  ;(dia.pedidos || [])
    .filter((p) => !p.cancelado)
    .forEach((p) =>
      p.itens.forEach((i) => {
        const atual = mapa.get(i.nome) || { nome: i.nome, qtd: 0, valor: 0 }
        atual.qtd += i.qtd
        atual.valor = arred(atual.valor + i.preco * i.qtd)
        mapa.set(i.nome, atual)
      })
    )
  return [...mapa.values()].sort((a, b) => b.qtd - a.qtd || a.nome.localeCompare(b.nome, 'pt-BR'))
}

export function situacaoDiferenca(diferenca) {
  if (diferenca > 0) return { chave: 'sobra', rotulo: 'Sobra' }
  if (diferenca < 0) return { chave: 'falta', rotulo: 'Falta' }
  return { chave: 'exato', rotulo: 'Exato' }
}

const csvNum = (n) => arred(n).toFixed(2).replace('.', ',')
// Texto livre sai entre aspas; se começar com =, +, -, @, tabulação ou retorno de linha,
// ganha um apóstrofo antes, para a planilha não ler como fórmula (spec 011, FR-013).
const csvTxt = (t) => {
  const texto = String(t ?? '')
  const seguro = /^[=+\-@\t\r]/.test(texto) ? `'${texto}` : texto
  return `"${seguro.replace(/"/g, '""')}"`
}

export function baixarCsv(nome, linhas) {
  const texto = '﻿' + linhas.map((l) => l.join(';')).join('\r\n')
  const blob = new Blob([texto], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function csvHistorico(dias) {
  const cab = [
    'Data',
    'Início',
    'Fechamento',
    'Troco que estava na gaveta',
    'Entradas',
    'Despesas',
    'Sangrias',
    'Resultado do dia',
    'Esperado em gaveta',
    'Contado em gaveta',
    'Diferença',
    'Situação',
  ]
  const linhas = dias.map((c) => {
    const r = calcular(c)
    return [
      dataCurta(c.inicio),
      hora(c.inicio),
      hora(c.fechamento),
      csvNum(c.trocoInicial),
      csvNum(r.entradas),
      csvNum(r.despesas),
      csvNum(r.sangrias),
      csvNum(r.resultado),
      csvNum(c.esperado),
      csvNum(c.contado),
      csvNum(c.diferenca),
      situacaoDiferenca(c.diferenca).rotulo,
    ]
  })
  const t = totaisPeriodo(dias)
  const total = [
    `Total do período (${contagem(t.dias, 'dia', 'dias')})`,
    '',
    '',
    '',
    csvNum(t.entradas),
    csvNum(t.despesas),
    csvNum(t.sangrias),
    csvNum(t.resultado),
    '',
    '',
    '',
    '',
  ]
  return [cab, ...linhas, total]
}

export function csvDetalhe(dia) {
  const r = calcular(dia)
  const itens = itensVendidos(dia)
  const resumo = [
    ['Resumo do dia'],
    ['Data', dataCurta(dia.inicio)],
    ['Início', hora(dia.inicio)],
    ['Fechamento', hora(dia.fechamento)],
    ['Troco que estava na gaveta', csvNum(dia.trocoInicial)],
    ['Entradas', csvNum(r.entradas)],
    ['Despesas', csvNum(r.despesas)],
    ['Sangrias', csvNum(r.sangrias)],
    ['Resultado do dia', csvNum(r.resultado)],
    ['Esperado em gaveta', csvNum(dia.esperado)],
    ['Contado em gaveta', csvNum(dia.contado)],
    ['Diferença', csvNum(dia.diferenca)],
    ['Situação', situacaoDiferenca(dia.diferenca).rotulo],
    [],
  ]
  const blocoItens = itens.length
    ? [['Itens vendidos'], ['Item', 'Quantidade', 'Valor'], ...itens.map((i) => [csvTxt(i.nome), String(i.qtd), csvNum(i.valor)]), []]
    : []
  const cab = [
    'Horário',
    'Tipo',
    'Descrição',
    'Canal ou categoria',
    'Pagamento ou origem',
    'Valor',
    'Situação',
    'Estornada em',
  ]
  const linhas = dia.movs.map((m) => [
    hora(m.criadaEm),
    m.tipo === 'venda' ? 'Venda' : 'Saída',
    csvTxt(m.descricao),
    m.tipo === 'venda' ? m.canal : m.categoria,
    m.tipo === 'venda' ? m.pagamento : m.origem,
    csvNum(m.valor),
    m.estornada ? 'Estornada' : 'Válida',
    m.estornada && m.estornadaEm ? dataEHora(m.estornadaEm) : '',
  ])
  return [...resumo, ...blocoItens, cab, ...linhas]
}

export function imprimir(modo) {
  document.body.dataset.imprimir = modo
  const limpar = () => {
    delete document.body.dataset.imprimir
    window.removeEventListener('afterprint', limpar)
  }
  window.addEventListener('afterprint', limpar)
  window.print()
}

// WhatsApp sem custo: só links wa.me e texto copiado, sem API nem integração.
export const soDigitos = (t) => String(t || '').replace(/\D/g, '')

export const telefoneValido = (t) => [10, 11].includes(soDigitos(t).length)

export function formatarTelefone(t) {
  const d = soDigitos(t)
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return t || ''
}

export const linkWhatsApp = (telefone, texto) =>
  `https://wa.me/${telefone ? `55${soDigitos(telefone)}` : ''}?text=${encodeURIComponent(texto)}`

export const ETAPAS_WHATSAPP = [
  { chave: 'recebido', rotulo: 'Pedido recebido' },
  { chave: 'entrega', rotulo: 'Saiu para entrega' },
  { chave: 'retirada', rotulo: 'Pronto para retirada' },
]

const listaItens = (pedido) => pedido.itens.map((i) => `${i.qtd} x ${i.nome}`).join('\n')

// O nome e o lema vêm da identidade da marca (spec 024), com a mesma preposição de antes.
export function mensagemPedido(pedido, etapa, marca = MARCA_PADRAO) {
  const nome = pedido.cliente
  const fim = marca.lema
  if (etapa === 'entrega') {
    return `Olá, ${nome}! O seu pedido ${pedido.numero} do ${marca.nome} saiu para entrega. Bom apetite!\n\n${fim}`
  }
  if (etapa === 'retirada') {
    return `Olá, ${nome}! O seu pedido ${pedido.numero} do ${marca.nome} está pronto para retirada no balcão.\n\n${fim}`
  }
  const obs = pedido.observacao ? `\nObservação: ${pedido.observacao}` : ''
  return (
    `Olá, ${nome}! Recebemos o seu pedido ${pedido.numero} no ${marca.nome}.\n\n` +
    `${listaItens(pedido)}${obs}\n\nTotal: ${brl(pedido.total)}\nPagamento: ${pedido.pagamento}\n\n${fim}`
  )
}

export function textoComanda(pedido) {
  const obs = pedido.observacao ? `\nOBSERVAÇÃO: ${pedido.observacao}` : ''
  return (
    `COZINHA, PEDIDO ${pedido.numero}\n${dataEHora(pedido.criadoEm)}, ${pedido.canal}\n` +
    `Cliente: ${pedido.cliente}\n\n${listaItens(pedido)}${obs}`
  )
}

// Sem item ativo, o texto é só o título. O preço leva espaço comum depois de "R$" (spec 023).
export function textoCardapio(cardapio, marca = MARCA_PADRAO) {
  const titulo = `Cardápio do ${marca.nome}`
  const ativos = cardapio.filter((i) => i.ativo).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  if (ativos.length === 0) return titulo
  const linhas = ativos.map((i) => `${i.nome}: ${brl(i.preco).replace(/\u00a0/g, ' ')}`).join('\n')
  return `${titulo}\n\n${linhas}\n\n${marca.lema}`
}

// Cópia pela área de transferência e, sem ela, pelo modo alternativo por seleção. O campo
// temporário fica dentro do recipiente (a janela aberta), para o foco não sair dela, e o foco
// volta ao elemento que o tinha (specs 021 e 022).
export async function copiarTexto(texto, recipiente) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(texto)
      return true
    }
  } catch {
    // segue para o modo alternativo
  }
  const anterior = document.activeElement
  const area = document.createElement('textarea')
  area.value = texto
  area.readOnly = true
  area.style.position = 'fixed'
  area.style.top = '0'
  area.style.left = '0'
  area.style.opacity = '0'
  ;(recipiente || document.body).appendChild(area)
  area.select()
  area.setSelectionRange(0, texto.length)
  let ok = false
  try {
    ok = Boolean(document.execCommand('copy'))
  } catch {
    ok = false
  }
  area.remove()
  if (anterior && typeof anterior.focus === 'function') anterior.focus()
  return ok
}
