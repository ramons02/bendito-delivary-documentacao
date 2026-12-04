import { expect } from '@playwright/test'
import { USUARIO_DEMONSTRACAO, SENHA_DEMONSTRACAO } from '../../src/credencialDemonstracao.js'

// Chaves de armazenamento que o protótipo usa no localStorage.
export const CHAVE = 'bendito-fogao-caixa'
export const CHAVE_SESSAO = 'bendito-fogao-sessao'
export const CHAVE_BLOQUEIO = 'bendito-fogao-bloqueio'
export const CHAVE_CONTAS = 'bf_contas'
export const CHAVE_MARCA = 'bf_marca'

// A credencial do administrador é a de demonstração do protótipo; as mesmas variáveis opcionais que o
// protótipo lê podem trocá-la (o servidor do Vite herda o ambiente do Playwright).
export const SENHA = process.env.VITE_PROTOTIPO_SENHA || SENHA_DEMONSTRACAO
export const USUARIO = (process.env.VITE_PROTOTIPO_USUARIO || USUARIO_DEMONSTRACAO).trim().toLowerCase()

const NBSP = ' '
export const brl = (n) =>
  `${n < 0 ? '-' : ''}R$${NBSP}${Math.abs(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

let seq = 0
const id = (p) => `${p}-${++seq}`

export const hoje = () => new Date().toISOString()

export const dataBr = (iso = hoje()) => new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Belem' })

export function venda(valor, pagamento, extra = {}) {
  return {
    id: id('v'),
    tipo: 'venda',
    valor,
    canal: 'WhatsApp/Balcão',
    pagamento,
    descricao: '',
    criadaEm: hoje(),
    estornada: false,
    ...extra,
  }
}

export function saida(valor, categoria, origem = 'Dinheiro da gaveta', extra = {}) {
  return {
    id: id('s'),
    tipo: 'saida',
    valor,
    categoria,
    origem,
    descricao: '',
    criadaEm: hoje(),
    estornada: false,
    ...extra,
  }
}

export const CARDAPIO_BASE = [
  { id: 'it-grande', nome: 'Marmita grande', preco: 28, ativo: true },
  { id: 'it-refri', nome: 'Refrigerante lata', preco: 6, ativo: true },
  { id: 'it-suco', nome: 'Suco natural', preco: 8, ativo: true },
  { id: 'it-antigo', nome: 'Prato antigo', preco: 10, ativo: false },
]

export function diaDeHoje(extra = {}) {
  return { id: 'dia-teste', inicio: hoje(), trocoInicial: 0, movs: [], pedidos: [], ...extra }
}

export function dadosBase({ dia, historico = [], cardapio = CARDAPIO_BASE } = {}) {
  return { dia: dia || diaDeHoje(), historico, cardapio }
}

// Semeia o localStorage antes de a página carregar, pelas mesmas chaves do protótipo.
// Só semeia na primeira carga, para que recarregar a página mantenha o que o protótipo gravou.
// A identidade da marca (bf_marca) também pode ser semeada.
export async function semear(page, { dados, logado = true, marca } = {}) {
  await page.addInitScript(
    ({ chave, chaveSessao, chaveMarca, dados: d, logado: l, usuario: u, marca: m }) => {
      if (localStorage.getItem('__semeado_e2e')) return
      localStorage.setItem('__semeado_e2e', '1')
      if (d) localStorage.setItem(chave, JSON.stringify(d))
      if (l) localStorage.setItem(chaveSessao, JSON.stringify({ usuario: u, ate: Date.now() + 3600 * 1000 }))
      if (m) localStorage.setItem(chaveMarca, JSON.stringify(m))
    },
    { chave: CHAVE, chaveSessao: CHAVE_SESSAO, chaveMarca: CHAVE_MARCA, dados, logado, usuario: USUARIO, marca }
  )
}

// Troca window.print por um registro, para verificar a impressão sem abrir o diálogo do navegador.
export async function espiarImpressao(page) {
  await page.addInitScript(() => {
    window.__impressoes = []
    window.print = () => window.__impressoes.push(document.body.dataset.imprimir || '')
  })
}

export async function abrirSistema(page, dados, { aba, impressao = false, marca } = {}) {
  if (impressao) await espiarImpressao(page)
  await semear(page, { dados, logado: true, marca })
  await page.goto('/')
  await expect(page.getByRole('navigation', { name: 'Seções', exact: true })).toBeVisible()
  if (aba) await irParaAba(page, aba)
}

export async function irParaAba(page, nome) {
  await page.getByRole('navigation', { name: 'Seções', exact: true }).getByRole('button', { name: nome, exact: true }).click()
}

export const estado = (page) => page.evaluate((chave) => JSON.parse(localStorage.getItem(chave)), CHAVE)

export const kpi = (page, rotulo) =>
  page.locator('.kpi', { has: page.locator('.kpi-rotulo', { hasText: new RegExp(`^${rotulo}$`) }) })

export const valorKpi = (page, rotulo) => kpi(page, rotulo).locator('.kpi-valor')

export async function lancarVenda(page, { valor, canal, pagamento, recebido, descricao }) {
  const form = page.locator('section.lancar form')
  await form.getByLabel('Valor da venda').fill(valor)
  if (canal) await form.getByRole('radio', { name: canal, exact: true }).click()
  if (pagamento) await form.getByRole('radio', { name: pagamento, exact: true }).click()
  if (recebido !== undefined) await form.getByLabel('Valor recebido do cliente').fill(recebido)
  if (descricao) await form.getByLabel('Pedido ou observação (opcional)').fill(descricao)
  await form.getByRole('button', { name: 'Registrar venda' }).click()
}

export async function lancarSaida(page, { valor, categoria, origem, descricao }) {
  await page.getByRole('tab', { name: 'Nova saída' }).click()
  const form = page.locator('section.lancar form')
  await form.getByLabel('Valor da saída').fill(valor)
  if (categoria) await form.getByRole('radio', { name: categoria, exact: true }).click()
  if (origem) await form.getByRole('radio', { name: origem, exact: true }).click()
  if (descricao) await form.getByLabel('Descrição (opcional)').fill(descricao)
  await form.getByRole('button', { name: 'Registrar saída' }).click()
}

export async function lerDownload(download) {
  const fs = await import('node:fs/promises')
  return fs.readFile(await download.path(), 'utf8')
}
