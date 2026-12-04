import { USUARIO_DEMONSTRACAO, SENHA_DEMONSTRACAO } from './credencialDemonstracao.js'

// Contas do administrador do protótipo (spec 024). Ficam no localStorage com a senha como digitada,
// porque a credencial do protótipo é de demonstração (Artigo VII). Na aplicação final as contas ficam
// no banco, só com o resumo da senha.

export const CHAVE_CONTAS = 'bf_contas'
export const CHAVE_BLOQUEIO = 'bendito-fogao-bloqueio'
export const MAX_CONTAS = 50
const MAX_FALHAS = 5
const BLOQUEIO_MS = 30 * 1000

// Conta inicial: a de demonstração, que as variáveis opcionais do Vite podem trocar.
export const ADMIN = {
  usuario: (import.meta.env.VITE_PROTOTIPO_USUARIO || USUARIO_DEMONSTRACAO).trim().toLowerCase(),
  senha: import.meta.env.VITE_PROTOTIPO_SENHA || SENHA_DEMONSTRACAO,
}

const contaInicial = () => [{ id: 1, usuario: ADMIN.usuario, senha: ADMIN.senha, ativa: true, ultimoAcesso: null }]

export function lerContas() {
  try {
    const c = JSON.parse(localStorage.getItem(CHAVE_CONTAS))
    if (Array.isArray(c) && c.length > 0) return c
  } catch {
    // segue com a conta inicial
  }
  return contaInicial()
}

export function gravarContas(contas) {
  try {
    localStorage.setItem(CHAVE_CONTAS, JSON.stringify(contas))
  } catch {
    // as contas valem só enquanto a página estiver aberta
  }
}

export const normalizarUsuario = (u) => String(u || '').trim().toLowerCase()

export const contaAtivaPorUsuario = (usuario) =>
  lerContas().find((c) => c.ativa && c.usuario === normalizarUsuario(usuario))

// Bloqueio do login, compartilhado com a senha atual de Minha conta (spec 024, FR-012).
export function lerBloqueio() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_BLOQUEIO)) || { falhas: 0, ate: 0 }
  } catch {
    return { falhas: 0, ate: 0 }
  }
}

export function gravarBloqueio(b) {
  try {
    localStorage.setItem(CHAVE_BLOQUEIO, JSON.stringify(b))
  } catch {
    // sem armazenamento, o bloqueio vale só enquanto a tela estiver aberta
  }
}

export const segundosDeBloqueio = (b = lerBloqueio(), agora = Date.now()) => Math.max(0, Math.ceil((b.ate - agora) / 1000))

// Conta uma tentativa errada e devolve o novo estado do bloqueio.
export function registrarFalha(b = lerBloqueio()) {
  const falhas = (b.ate && b.ate <= Date.now() ? 0 : b.falhas) + 1
  const novo = falhas >= MAX_FALHAS ? { falhas: 0, ate: Date.now() + BLOQUEIO_MS } : { falhas, ate: 0 }
  gravarBloqueio(novo)
  return novo
}

export const zerarFalhas = () => gravarBloqueio({ falhas: 0, ate: 0 })

const bytes = (t) => new TextEncoder().encode(t).length

// Regras de usuário e senha (spec 024, FR-010, FR-011 e FR-017), na ordem.
export function erroUsuario(usuario) {
  const u = String(usuario || '').trim()
  if (!u) return 'Informe o usuário.'
  if ([...u].length > 60) return 'O usuário pode ter no máximo 60 caracteres.'
  return ''
}

export function erroSenha(senha) {
  if (!senha) return 'Informe a senha.'
  if ([...senha].length < 8) return 'A senha precisa ter ao menos 8 caracteres.'
  if (bytes(senha) > 72) return 'A senha é longa demais.'
  return ''
}

export const erroConfirmacao = (senha, confirmacao) =>
  senha !== confirmacao ? 'A confirmação precisa ser igual à senha.' : ''

export const mensagemBloqueio = (s) =>
  `Muitas tentativas erradas. O login está bloqueado por ${s} ${s === 1 ? 'segundo' : 'segundos'}.`
