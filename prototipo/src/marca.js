import { createContext, useContext } from 'react'

// Identidade da marca do protótipo (spec 024). Fica no localStorage, só para demonstração (Artigo VII).
// Na aplicação final ela vem da API, e a logo pelo endereço com a versão.

export const CHAVE_MARCA = 'bf_marca'
export const LOGO_PADRAO = '/logo.jpeg'
export const LOGO_MAX_BYTES = 1024 * 1024

// Seis cores com um tom principal e um tom escuro (FR-027). A primeira é o padrão.
export const CORES = [
  { codigo: 'LARANJA', nome: 'Laranja chama', principal: '#f58a1f', escuro: '#d86c0c' },
  { codigo: 'TOMATE', nome: 'Vermelho tomate', principal: '#f47a5f', escuro: '#df4a30' },
  { codigo: 'MOSTARDA', nome: 'Amarelo mostarda', principal: '#f2b232', escuro: '#a17717' },
  { codigo: 'ERVA', nome: 'Verde erva', principal: '#5cc066', escuro: '#22922e' },
  { codigo: 'CEU', nome: 'Azul céu', principal: '#5aaee6', escuro: '#1d84cd' },
  { codigo: 'GOIABA', nome: 'Rosa goiaba', principal: '#f2839f', escuro: '#e0466c' },
]

export const MARCA_PADRAO = Object.freeze({
  nome: 'Bendito Fogão',
  lema: 'Feito no dia, feito com amor!',
  whatsapp1: '62994007655',
  whatsapp2: '62993239352',
  instagram: 'benditofogaocaseiro2026',
  cor: 'LARANJA',
  logo: null,
})

export const MarcaContexto = createContext(MARCA_PADRAO)
export const useMarca = () => useContext(MarcaContexto)

export const urlLogo = (marca) => marca.logo || LOGO_PADRAO
export const corDaMarca = (marca) => CORES.find((c) => c.codigo === marca.cor) || CORES[0]
export const altLogo = (marca) => `${marca.nome} Marmitaria Delivery`

export function lerMarca() {
  try {
    const m = JSON.parse(localStorage.getItem(CHAVE_MARCA))
    if (m && m.nome && m.lema) return { ...MARCA_PADRAO, ...m }
  } catch {
    // sem armazenamento, vale o padrão
  }
  return { ...MARCA_PADRAO }
}

export function gravarMarca(marca) {
  try {
    localStorage.setItem(CHAVE_MARCA, JSON.stringify(marca))
  } catch {
    // a identidade vale só enquanto a página estiver aberta
  }
}

export function restaurarMarca() {
  try {
    localStorage.removeItem(CHAVE_MARCA)
  } catch {
    // nada a limpar
  }
  return { ...MARCA_PADRAO }
}

// Troca só os dois tons da cor de ação (FR-028).
export function aplicarCor(marca) {
  const cor = corDaMarca(marca)
  const raiz = document.documentElement.style
  raiz.setProperty('--laranja', cor.principal)
  raiz.setProperty('--laranja-escuro', cor.escuro)
}

const digitos = (t) => String(t || '').replace(/\D/g, '')

// "WhatsApp DD NNNNN-NNNN" ou "WhatsApp DD NNNN-NNNN" (FR-036).
export function rotuloWhatsApp(numero) {
  const d = digitos(numero)
  const meio = d.length === 11 ? 7 : 6
  return `WhatsApp ${d.slice(0, 2)} ${d.slice(2, meio)}-${d.slice(meio)}`
}

export const linhasWhatsApp = (marca) => [marca.whatsapp1, marca.whatsapp2].filter(Boolean).map(rotuloWhatsApp)

export const contatosDaMarca = (marca) => [
  ...linhasWhatsApp(marca),
  ...(marca.instagram ? [`@${marca.instagram}`] : []),
]

const tamanho = (t) => [...t].length

// Normaliza e confere os campos da identidade, na ordem do FR-031. Devolve { marca, erros }.
export function validarMarca(campos) {
  const nome = campos.nome.trim()
  const lema = campos.lema.trim()
  const whatsapp1 = digitos(campos.whatsapp1)
  const whatsapp2 = digitos(campos.whatsapp2)
  const instagram = campos.instagram.trim().replace(/^@/, '').toLowerCase()
  const erros = {}
  if (!nome) erros.nome = 'Informe o nome da marca.'
  else if (tamanho(nome) > 40) erros.nome = 'O nome da marca pode ter no máximo 40 caracteres.'
  if (!lema) erros.lema = 'Informe o lema.'
  else if (tamanho(lema) > 80) erros.lema = 'O lema pode ter no máximo 80 caracteres.'
  const telefoneRuim = (bruto, d) => bruto.trim() !== '' && ![10, 11].includes(d.length)
  if (telefoneRuim(campos.whatsapp1, whatsapp1)) erros.whatsapp1 = 'Informe o WhatsApp com DDD, 10 ou 11 números.'
  if (telefoneRuim(campos.whatsapp2, whatsapp2)) erros.whatsapp2 = 'Informe o WhatsApp com DDD, 10 ou 11 números.'
  if (instagram && !/^[a-z0-9._]{1,30}$/.test(instagram)) {
    erros.instagram = 'Use só letras, números, ponto e sublinhado, até 30 caracteres.'
  }
  if (!CORES.some((c) => c.codigo === campos.cor)) erros.cor = 'Escolha uma cor da lista.'
  return {
    erros,
    marca: {
      nome,
      lema,
      whatsapp1: whatsapp1 || null,
      whatsapp2: whatsapp2 || null,
      instagram: instagram || null,
      cor: campos.cor,
    },
  }
}

// Tipo pelo conteúdo, não pelo nome do arquivo (FR-030).
export function tipoDaImagem(bytes) {
  const b = (i) => bytes[i]
  if (b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47) return 'image/png'
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return 'image/jpeg'
  const texto = (ini, fim) => String.fromCharCode(...bytes.slice(ini, fim))
  if (bytes.length >= 12 && texto(0, 4) === 'RIFF' && texto(8, 12) === 'WEBP') return 'image/webp'
  return null
}
