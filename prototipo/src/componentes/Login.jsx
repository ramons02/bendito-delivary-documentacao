import { useEffect, useState } from 'react'
import { contagem } from '../utils.js'

// Credencial de demonstração só para o protótipo. Na aplicação final a autenticação vem do back-end.
// A senha vem da variável de ambiente VITE_PROTOTIPO_SENHA e nunca é escrita no repositório.
// Sem ela, nenhuma senha é aceita: o login recusa toda tentativa como credencial incorreta.
// O usuário pode vir de VITE_PROTOTIPO_USUARIO; sem ela, vale `admin`.
export const ADMIN = {
  usuario: (import.meta.env.VITE_PROTOTIPO_USUARIO || 'admin').trim().toLowerCase(),
  senha: import.meta.env.VITE_PROTOTIPO_SENHA || '',
}

const MAX_FALHAS = 5
const BLOQUEIO_MS = 30 * 1000
const CHAVE_BLOQUEIO = 'bendito-fogao-bloqueio'

function lerBloqueio() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_BLOQUEIO)) || { falhas: 0, ate: 0 }
  } catch {
    return { falhas: 0, ate: 0 }
  }
}

function gravarBloqueio(b) {
  try {
    localStorage.setItem(CHAVE_BLOQUEIO, JSON.stringify(b))
  } catch {
    // sem armazenamento, o bloqueio vale só enquanto a tela estiver aberta
  }
}

const icone = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

const Usuario = () => (
  <svg {...icone}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
)

const Cadeado = () => (
  <svg {...icone}>
    <rect x="5" y="10" width="14" height="10" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
)

const Seta = () => (
  <svg {...icone}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
)

const OlhoAberto = () => (
  <svg {...icone}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)

const OlhoFechado = () => (
  <svg {...icone}>
    <path d="M17.9 17.9A10.1 10.1 0 0 1 12 19c-6.4 0-10-7-10-7a17.6 17.6 0 0 1 4.1-4.9M9.9 5.2A9.6 9.6 0 0 1 12 5c6.4 0 10 7 10 7a17.7 17.7 0 0 1-2.2 3.2" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    <path d="M2 2l20 20" />
  </svg>
)

const DESTAQUES = ['Vendas do dia com troco na hora', 'Saídas e gaveta sempre em dia', 'Fechamento e histórico guardados']

export default function Login({ onEntrar, onVoltar }) {
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrar, setMostrar] = useState(false)
  const [erro, setErro] = useState('')
  const [bloqueio, setBloqueio] = useState(lerBloqueio)
  const [agora, setAgora] = useState(Date.now())

  const segundos = Math.max(0, Math.ceil((bloqueio.ate - agora) / 1000))
  const bloqueado = segundos > 0

  useEffect(() => {
    if (!bloqueado) return undefined
    const id = setInterval(() => setAgora(Date.now()), 500)
    return () => clearInterval(id)
  }, [bloqueado])

  const enviar = (e) => {
    e.preventDefault()
    if (bloqueado) return
    if (!usuario.trim() || !senha) {
      setErro('Informe o usuário e a senha.')
      return
    }
    if (!ADMIN.senha || usuario.trim().toLowerCase() !== ADMIN.usuario || senha !== ADMIN.senha) {
      const falhas = (bloqueio.ate && bloqueio.ate <= Date.now() ? 0 : bloqueio.falhas) + 1
      const novo = falhas >= MAX_FALHAS ? { falhas: 0, ate: Date.now() + BLOQUEIO_MS } : { falhas, ate: 0 }
      gravarBloqueio(novo)
      setBloqueio(novo)
      setAgora(Date.now())
      setErro('Usuário ou senha incorretos.')
      return
    }
    gravarBloqueio({ falhas: 0, ate: 0 })
    onEntrar()
  }

  return (
    <div className="login">
      <aside className="login-lado">
        <img className="login-logo" src="/logo.jpeg" alt="Bendito Fogão Marmitaria Delivery" />
        <p className="login-lema">Feito no dia, feito com amor!</p>
        <p className="login-frase">O caixa da marmitaria, simples como a cozinha precisa.</p>
        <ul className="login-destaques">
          {DESTAQUES.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </aside>

      <section className="login-painel">
        <button type="button" className="login-voltar" onClick={onVoltar}>
          <Seta />
          Voltar para o início
        </button>

        <form className="login-form" onSubmit={enviar} noValidate>
          <p className="login-etiqueta">Área restrita</p>
          <h1 className="login-titulo">Acesso ao caixa</h1>
          <p className="login-sub">Entre com o usuário do administrador para lançar e conferir o dia.</p>

          <div className={`campo ${erro ? 'com-erro' : ''}`}>
            <label htmlFor="login-usuario">Usuário</label>
            <div className="campo-icone">
              <span className="campo-icone-lado">
                <Usuario />
              </span>
              <input
                id="login-usuario"
                className="texto"
                autoComplete="username"
                autoFocus
                placeholder="Digite seu usuário"
                value={usuario}
                onChange={(e) => {
                  setUsuario(e.target.value)
                  setErro('')
                }}
              />
            </div>
          </div>

          <div className={`campo ${erro ? 'com-erro' : ''}`}>
            <label htmlFor="login-senha">Senha</label>
            <div className="campo-icone">
              <span className="campo-icone-lado">
                <Cadeado />
              </span>
              <input
                id="login-senha"
                className="texto"
                type={mostrar ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => {
                  setSenha(e.target.value)
                  setErro('')
                }}
              />
              <button
                type="button"
                className="olho"
                aria-label={mostrar ? 'Ocultar senha' : 'Mostrar senha'}
                aria-pressed={mostrar}
                onClick={() => setMostrar((m) => !m)}
              >
                {mostrar ? <OlhoFechado /> : <OlhoAberto />}
              </button>
            </div>
          </div>

          {bloqueado ? (
            <p className="login-erro" role="alert">
              Muitas tentativas erradas. O login está bloqueado por {contagem(segundos, 'segundo', 'segundos')}.
            </p>
          ) : (
            erro && (
              <p className="login-erro" role="alert">
                {erro}
              </p>
            )
          )}

          <button type="submit" className="botao botao-principal botao-grande" disabled={bloqueado}>
            Entrar
          </button>
          <p className="login-nota">Acesso exclusivo do administrador do Bendito Fogão.</p>
        </form>
      </section>
    </div>
  )
}
