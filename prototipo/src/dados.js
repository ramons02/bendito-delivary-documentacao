import { esperadoEmGaveta, arred } from './utils.js'

export const CANAIS = ['WhatsApp/Balcão', 'Telefone', 'iFood', 'App Próprio', 'Rappi/Outros']

export const PAGAMENTOS = [
  'Dinheiro',
  'PIX',
  'Cartão de Crédito',
  'Cartão de Débito',
  'Voucher/VR',
  'Pago Online no App',
]

export const CATEGORIAS = [
  'Pagamento de Motoboy',
  'Compra de Insumos',
  'Compra Emergencial',
  'Outras Despesas',
  'Sangria',
]

export const ORIGENS = ['Dinheiro da gaveta', 'Conta/PIX']

export const novoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

function quando(diasAtras, h, m) {
  const d = new Date()
  d.setDate(d.getDate() - diasAtras)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

function venda(dia, h, m, valor, canal, pagamento, descricao, estornada = false) {
  return {
    estornadaEm: estornada ? quando(dia, h, m + 5) : undefined,
    id: novoId(),
    tipo: 'venda',
    valor,
    canal,
    pagamento,
    descricao,
    criadaEm: quando(dia, h, m),
    estornada,
  }
}

function saida(dia, h, m, valor, categoria, origem, descricao) {
  return {
    id: novoId(),
    tipo: 'saida',
    valor,
    categoria,
    origem,
    descricao,
    criadaEm: quando(dia, h, m),
    estornada: false,
  }
}

function fechar(caixa, contado) {
  const esperado = esperadoEmGaveta(caixa, caixa.trocoInicial)
  return { ...caixa, esperado, contado, diferenca: arred(contado - esperado) }
}

export function caixasDeExemplo() {
  const um = fechar(
    {
      id: novoId(),
      inicio: quando(1, 10, 30),
      fechamento: quando(1, 22, 15),
      trocoInicial: 150,
      movs: [
        venda(1, 11, 5, 32, 'WhatsApp/Balcão', 'Dinheiro', 'Marmita grande'),
        venda(1, 11, 40, 54, 'iFood', 'Pago Online no App', 'Duas marmitas'),
        venda(1, 12, 10, 28, 'WhatsApp/Balcão', 'PIX', 'Marmita média'),
        venda(1, 12, 35, 96, 'WhatsApp/Balcão', 'Dinheiro', 'Quatro marmitas'),
        venda(1, 13, 20, 36, 'App Próprio', 'Cartão de Débito', 'Marmita grande'),
        venda(1, 18, 45, 42, 'Rappi/Outros', 'Voucher/VR', 'Marmita com bebida'),
        venda(1, 19, 10, 30, 'WhatsApp/Balcão', 'Dinheiro', 'Lançada em duplicidade', true),
        saida(1, 14, 0, 60, 'Pagamento de Motoboy', 'Dinheiro da gaveta', 'Diárias do dia do almoço'),
        saida(1, 16, 30, 25, 'Compra Emergencial', 'Dinheiro da gaveta', 'Gás'),
        saida(1, 21, 0, 100, 'Sangria', 'Dinheiro da gaveta', 'Retirada do excesso'),
      ],
    },
    92
  )

  const dois = fechar(
    {
      id: novoId(),
      inicio: quando(2, 10, 45),
      fechamento: quando(2, 22, 0),
      trocoInicial: 200,
      movs: [
        venda(2, 11, 15, 64, 'WhatsApp/Balcão', 'Dinheiro', 'Duas marmitas grandes'),
        venda(2, 12, 0, 38, 'iFood', 'Pago Online no App', 'Marmita grande'),
        venda(2, 12, 45, 76, 'WhatsApp/Balcão', 'Cartão de Crédito', 'Três marmitas'),
        venda(2, 13, 30, 35, 'App Próprio', 'PIX', 'Marmita média com suco'),
        venda(2, 19, 0, 48, 'WhatsApp/Balcão', 'Dinheiro', 'Duas marmitas'),
        saida(2, 15, 0, 80, 'Pagamento de Motoboy', 'Conta/PIX', 'Pagamento por PIX'),
        saida(2, 17, 10, 45, 'Compra Emergencial', 'Dinheiro da gaveta', 'Embalagens'),
      ],
    },
    267
  )

  const tres = fechar(
    {
      id: novoId(),
      inicio: quando(3, 10, 20),
      fechamento: quando(3, 21, 40),
      trocoInicial: 120,
      movs: [
        venda(3, 11, 0, 30, 'WhatsApp/Balcão', 'Dinheiro', 'Marmita grande'),
        venda(3, 11, 50, 60, 'WhatsApp/Balcão', 'Dinheiro', 'Duas marmitas'),
        venda(3, 12, 30, 44, 'iFood', 'Pago Online no App', 'Marmita com bebida'),
        venda(3, 13, 10, 33, 'App Próprio', 'Cartão de Débito', 'Marmita grande'),
        saida(3, 15, 20, 40, 'Pagamento de Motoboy', 'Dinheiro da gaveta', 'Taxa de entrega'),
        saida(3, 20, 30, 50, 'Sangria', 'Dinheiro da gaveta', 'Retirada do excesso'),
      ],
    },
    125
  )

  return [um, dois, tres]
}

export function cardapioDeExemplo() {
  return [
    ['Marmita pequena', 18],
    ['Marmita média', 22],
    ['Marmita grande', 28],
    ['Marmita executiva', 32],
    ['Refrigerante lata', 6],
    ['Suco natural', 8],
    ['Água mineral', 3],
    ['Sobremesa do dia', 7],
  ].map(([nome, preco]) => ({ id: novoId(), nome, preco, ativo: true }))
}
