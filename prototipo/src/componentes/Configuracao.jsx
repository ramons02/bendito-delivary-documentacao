import { useEffect, useRef, useState } from 'react'
import { dataEHora } from '../utils.js'
import {
  CORES,
  LOGO_MAX_BYTES,
  MARCA_PADRAO,
  tipoDaImagem,
  urlLogo,
  validarMarca,
} from '../marca.js'
import {
  MAX_CONTAS,
  erroConfirmacao,
  erroSenha,
  erroUsuario,
  mensagemBloqueio,
  normalizarUsuario,
  registrarFalha,
  segundosDeBloqueio,
  zerarFalhas,
} from '../contas.js'

// Tela Configuração do protótipo (spec 024, contrato de tela). Contas e identidade ficam no
// localStorage, só para demonstração. Diferenças da aplicação final, por desenho: não há sessões em
// outros aparelhos para encerrar e a senha fica como digitada (Artigo VII).

const temErro = (erros) => Object.values(erros).some(Boolean)

// Leva o foco ao campo do primeiro erro, na ordem dos campos.
function focarPrimeiro(erros, ids) {
  const chave = Object.keys(ids).find((k) => erros[k])
  if (chave) document.getElementById(ids[chave])?.focus()
}

function Campo({ id, rotulo, erro, valor, onValor, tipo = 'text', ...resto }) {
  return (
    <div className={`campo ${erro ? 'com-erro' : ''}`}>
      <label htmlFor={id}>{rotulo}</label>
      <input
        id={id}
        className="texto"
        type={tipo}
        value={valor}
        onChange={(e) => onValor(e.target.value)}
        aria-invalid={erro ? 'true' : undefined}
        aria-describedby={erro ? `${id}-erro` : undefined}
        {...resto}
      />
      {erro && (
        <p className="erro" id={`${id}-erro`}>
          {erro}
        </p>
      )}
    </div>
  )
}

// Aviso de sucesso, anunciado e com o foco ao aparecer.
function Aviso({ texto }) {
  const ref = useRef(null)
  useEffect(() => {
    if (texto) ref.current?.focus()
  }, [texto])
  if (!texto) return null
  return (
    <p className="aviso-ok config-aviso" role="status" tabIndex={-1} ref={ref}>
      {texto}
    </p>
  )
}

// Confere a senha atual com o bloqueio do login compartilhado (spec 024, FR-012 e FR-013).
function conferirSenhaAtual(conta, senhaAtual) {
  const antes = segundosDeBloqueio()
  if (antes > 0) return { bloqueio: antes }
  if (senhaAtual !== conta.senha) {
    const novo = registrarFalha()
    if (novo.ate > 0) return { bloqueio: segundosDeBloqueio(novo) }
    return { erro: 'Senha atual incorreta.' }
  }
  zerarFalhas()
  return {}
}

function MinhaConta({ conta, contas, onSalvarContas, onUsuarioAlterado }) {
  const vazioU = { usuario: '', senhaAtual: '' }
  const vazioS = { senhaAtual: '', senhaNova: '', confirmacao: '' }
  const [formU, setFormU] = useState(vazioU)
  const [errosU, setErrosU] = useState({})
  const [alertaU, setAlertaU] = useState('')
  const [formS, setFormS] = useState(vazioS)
  const [errosS, setErrosS] = useState({})
  const [alertaS, setAlertaS] = useState('')
  const [aviso, setAviso] = useState('')

  const editarU = (campo) => (v) => {
    setFormU((f) => ({ ...f, [campo]: v }))
    setErrosU((e) => ({ ...e, [campo]: '' }))
    setAviso('')
  }
  const editarS = (campo) => (v) => {
    setFormS((f) => ({ ...f, [campo]: v }))
    setErrosS((e) => ({ ...e, [campo]: '' }))
    setAviso('')
  }

  const idsU = { usuario: 'mc-usuario-novo', senhaAtual: 'mc-usuario-senha-atual' }
  const idsS = { senhaAtual: 'mc-senha-atual', senhaNova: 'mc-senha-nova', confirmacao: 'mc-senha-confirmacao' }

  const recusarU = (erros) => {
    setErrosU(erros)
    focarPrimeiro(erros, idsU)
  }
  const recusarS = (erros) => {
    setErrosS(erros)
    focarPrimeiro(erros, idsS)
  }

  const trocarUsuario = (e) => {
    e.preventDefault()
    setAlertaU('')
    setAviso('')
    const erros = { usuario: erroUsuario(formU.usuario), senhaAtual: formU.senhaAtual ? '' : 'Informe a senha atual.' }
    if (temErro(erros)) return recusarU(erros)
    const r = conferirSenhaAtual(conta, formU.senhaAtual)
    if (r.bloqueio) {
      setErrosU({})
      return setAlertaU(mensagemBloqueio(r.bloqueio))
    }
    if (r.erro) return recusarU({ senhaAtual: r.erro })
    const novo = normalizarUsuario(formU.usuario)
    if (novo === conta.usuario) return recusarU({ usuario: 'Informe um usuário diferente do atual.' })
    if (contas.some((c) => c.id !== conta.id && c.usuario === novo)) {
      return recusarU({ usuario: 'Este usuário já está em uso.' })
    }
    onSalvarContas(contas.map((c) => (c.id === conta.id ? { ...c, usuario: novo } : c)))
    onUsuarioAlterado({ ...conta, usuario: novo })
    setErrosU({})
    setFormU(vazioU)
    setAviso('Usuário alterado. As outras sessões desta conta foram encerradas.')
  }

  const trocarSenha = (e) => {
    e.preventDefault()
    setAlertaS('')
    setAviso('')
    const erros = {
      senhaAtual: formS.senhaAtual ? '' : 'Informe a senha atual.',
      senhaNova: erroSenha(formS.senhaNova),
      confirmacao: erroConfirmacao(formS.senhaNova, formS.confirmacao),
    }
    if (temErro(erros)) return recusarS(erros)
    const r = conferirSenhaAtual(conta, formS.senhaAtual)
    if (r.bloqueio) {
      setErrosS({})
      return setAlertaS(mensagemBloqueio(r.bloqueio))
    }
    if (r.erro) return recusarS({ senhaAtual: r.erro })
    if (formS.senhaNova === conta.senha) return recusarS({ senhaNova: 'A senha nova precisa ser diferente da atual.' })
    onSalvarContas(contas.map((c) => (c.id === conta.id ? { ...c, senha: formS.senhaNova } : c)))
    setErrosS({})
    setFormS(vazioS)
    setAviso('Senha alterada. As outras sessões desta conta foram encerradas.')
  }

  return (
    <section className="cartao config-secao" aria-labelledby="config-minha-conta">
      <h3 id="config-minha-conta">Minha conta</h3>
      <p className="texto-suave">Usuário atual: {conta.usuario}</p>
      <Aviso texto={aviso} />
      <div className="config-forms">
        <form className="config-form" aria-labelledby="config-trocar-usuario" onSubmit={trocarUsuario} noValidate>
          <h4 id="config-trocar-usuario">Trocar usuário</h4>
          <Campo id={idsU.usuario} rotulo="Usuário novo" autoComplete="off" erro={errosU.usuario} valor={formU.usuario} onValor={editarU('usuario')} />
          <Campo id={idsU.senhaAtual} rotulo="Senha atual" tipo="password" autoComplete="current-password" erro={errosU.senhaAtual} valor={formU.senhaAtual} onValor={editarU('senhaAtual')} />
          {alertaU && (
            <p className="config-alerta" role="alert">
              {alertaU}
            </p>
          )}
          <button type="submit" className="botao botao-principal">
            Salvar usuário
          </button>
        </form>

        <form className="config-form" aria-labelledby="config-trocar-senha" onSubmit={trocarSenha} noValidate>
          <h4 id="config-trocar-senha">Trocar senha</h4>
          <Campo id={idsS.senhaAtual} rotulo="Senha atual" tipo="password" autoComplete="current-password" erro={errosS.senhaAtual} valor={formS.senhaAtual} onValor={editarS('senhaAtual')} />
          <Campo id={idsS.senhaNova} rotulo="Senha nova" tipo="password" autoComplete="new-password" erro={errosS.senhaNova} valor={formS.senhaNova} onValor={editarS('senhaNova')} />
          <Campo id={idsS.confirmacao} rotulo="Confirmar senha nova" tipo="password" autoComplete="new-password" erro={errosS.confirmacao} valor={formS.confirmacao} onValor={editarS('confirmacao')} />
          {alertaS && (
            <p className="config-alerta" role="alert">
              {alertaS}
            </p>
          )}
          <button type="submit" className="botao botao-principal">
            Salvar senha
          </button>
        </form>
      </div>
    </section>
  )
}

function ContasAdministrador({ conta, contas, onSalvarContas }) {
  const vazioN = { usuario: '', senha: '', confirmacao: '' }
  const vazioR = { senha: '', confirmacao: '' }
  const [formN, setFormN] = useState(vazioN)
  const [errosN, setErrosN] = useState({})
  const [alertaN, setAlertaN] = useState('')
  const [aberto, setAberto] = useState(null)
  const [formR, setFormR] = useState(vazioR)
  const [errosR, setErrosR] = useState({})
  const [aviso, setAviso] = useState('')

  const idsN = { usuario: 'contas-usuario', senha: 'contas-senha', confirmacao: 'contas-confirmacao' }
  const idsR = { senha: 'contas-redefinir-senha', confirmacao: 'contas-redefinir-confirmacao' }

  const ordenadas = [...contas].sort((a, b) => a.usuario.localeCompare(b.usuario, 'pt-BR'))
  const alvo = aberto ? contas.find((c) => c.id === aberto.id) : null

  // Ao abrir, foco no primeiro campo ou no Cancelar da confirmação (FR-024).
  useEffect(() => {
    if (!aberto) return
    const id = aberto.tipo === 'redefinir' ? idsR.senha : 'contas-desativar-cancelar'
    document.getElementById(id)?.focus()
  }, [aberto]) // eslint-disable-line react-hooks/exhaustive-deps

  const abrir = (tipo, c) => {
    setAviso('')
    setFormR(vazioR)
    setErrosR({})
    setAberto({ tipo, id: c.id })
  }

  const cancelar = () => {
    const anterior = aberto
    setAberto(null)
    requestAnimationFrame(() => document.querySelector(`[data-acao="${anterior.tipo}-${anterior.id}"]`)?.focus())
  }

  const concluir = (novas, texto) => {
    onSalvarContas(novas)
    setAberto(null)
    setAviso(texto)
  }

  const editarN = (campo) => (v) => {
    setFormN((f) => ({ ...f, [campo]: v }))
    setErrosN((e) => ({ ...e, [campo]: '' }))
    setAlertaN('')
    setAviso('')
  }
  const editarR = (campo) => (v) => {
    setFormR((f) => ({ ...f, [campo]: v }))
    setErrosR((e) => ({ ...e, [campo]: '' }))
    setAviso('')
  }

  const criar = (e) => {
    e.preventDefault()
    setAlertaN('')
    setAviso('')
    setAberto(null)
    const erros = {
      usuario: erroUsuario(formN.usuario),
      senha: erroSenha(formN.senha),
      confirmacao: erroConfirmacao(formN.senha, formN.confirmacao),
    }
    if (temErro(erros)) {
      setErrosN(erros)
      return focarPrimeiro(erros, idsN)
    }
    const usuario = normalizarUsuario(formN.usuario)
    if (contas.some((c) => c.usuario === usuario)) {
      setErrosN({ usuario: 'Este usuário já está em uso.' })
      return focarPrimeiro({ usuario: true }, idsN)
    }
    if (contas.length >= MAX_CONTAS) {
      setErrosN({})
      return setAlertaN(`O limite de ${MAX_CONTAS} contas foi atingido.`)
    }
    const id = Math.max(0, ...contas.map((c) => c.id)) + 1
    setErrosN({})
    setFormN(vazioN)
    concluir([...contas, { id, usuario, senha: formN.senha, ativa: true, ultimoAcesso: null }], 'Conta criada.')
  }

  const redefinir = (e) => {
    e.preventDefault()
    const erros = { senha: erroSenha(formR.senha), confirmacao: erroConfirmacao(formR.senha, formR.confirmacao) }
    if (temErro(erros)) {
      setErrosR(erros)
      return focarPrimeiro(erros, idsR)
    }
    concluir(
      contas.map((c) => (c.id === alvo.id ? { ...c, senha: formR.senha } : c)),
      'Senha redefinida. As sessões abertas dessa conta foram encerradas.'
    )
  }

  const mudarSituacao = (c, ativa) =>
    concluir(
      contas.map((x) => (x.id === c.id ? { ...x, ativa } : x)),
      ativa ? 'Conta reativada.' : 'Conta desativada.'
    )

  return (
    <section className="cartao config-secao" aria-labelledby="config-contas">
      <h3 id="config-contas">Contas</h3>
      <Aviso texto={aviso} />
      <div className="config-contas tabela-rolagem">
        <table className="tabela">
          <thead>
            <tr>
              <th scope="col">Usuário</th>
              <th scope="col">Situação</th>
              <th scope="col">Último acesso</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            {ordenadas.map((c) => {
              const propria = c.id === conta.id
              return (
                <tr key={c.id} data-usuario={c.usuario}>
                  <td data-rotulo="Usuário">
                    <span>
                      {c.usuario}
                      {propria && <span className="config-voce">Você</span>}
                    </span>
                  </td>
                  <td data-rotulo="Situação">{c.ativa ? 'Ativa' : 'Desativada'}</td>
                  <td data-rotulo="Último acesso">{c.ultimoAcesso ? dataEHora(c.ultimoAcesso) : 'Nunca entrou'}</td>
                  <td data-rotulo="Ações">
                    {!propria && (
                      <span className="config-acoes">
                        <button
                          type="button"
                          className="botao botao-mini botao-contorno"
                          data-acao={`redefinir-${c.id}`}
                          aria-label={`Redefinir senha de ${c.usuario}`}
                          onClick={() => abrir('redefinir', c)}
                        >
                          Redefinir senha
                        </button>
                        {c.ativa ? (
                          <button
                            type="button"
                            className="botao botao-mini botao-contorno"
                            data-acao={`desativar-${c.id}`}
                            aria-label={`Desativar ${c.usuario}`}
                            onClick={() => abrir('desativar', c)}
                          >
                            Desativar
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="botao botao-mini botao-contorno"
                            aria-label={`Reativar ${c.usuario}`}
                            onClick={() => {
                              setAviso('')
                              mudarSituacao(c, true)
                            }}
                          >
                            Reativar
                          </button>
                        )}
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {alvo && aberto.tipo === 'redefinir' && (
        <form className="config-form" aria-labelledby="config-redefinir" onSubmit={redefinir} noValidate>
          <h4 id="config-redefinir">Redefinir a senha de {alvo.usuario}</h4>
          <Campo id={idsR.senha} rotulo="Senha nova" tipo="password" autoComplete="new-password" erro={errosR.senha} valor={formR.senha} onValor={editarR('senha')} />
          <Campo id={idsR.confirmacao} rotulo="Confirmar senha nova" tipo="password" autoComplete="new-password" erro={errosR.confirmacao} valor={formR.confirmacao} onValor={editarR('confirmacao')} />
          <div className="config-acoes">
            <button type="button" className="botao botao-contorno" onClick={cancelar}>
              Cancelar
            </button>
            <button type="submit" className="botao botao-principal">
              Salvar senha
            </button>
          </div>
        </form>
      )}

      {alvo && aberto.tipo === 'desativar' && (
        <div className="config-confirmacao">
          <p>Desativar a conta {alvo.usuario}? Ela sai do sistema na hora e não entra mais até ser reativada.</p>
          <div className="config-acoes">
            <button type="button" id="contas-desativar-cancelar" className="botao botao-contorno" onClick={cancelar}>
              Cancelar
            </button>
            <button type="button" className="botao botao-perigo" onClick={() => mudarSituacao(alvo, false)}>
              Desativar
            </button>
          </div>
        </div>
      )}

      <form className="config-form" aria-labelledby="config-nova-conta" onSubmit={criar} noValidate>
        <h4 id="config-nova-conta">Nova conta</h4>
        <Campo id={idsN.usuario} rotulo="Usuário" autoComplete="off" erro={errosN.usuario} valor={formN.usuario} onValor={editarN('usuario')} />
        <Campo id={idsN.senha} rotulo="Senha inicial" tipo="password" autoComplete="new-password" erro={errosN.senha} valor={formN.senha} onValor={editarN('senha')} />
        <Campo id={idsN.confirmacao} rotulo="Confirmar senha" tipo="password" autoComplete="new-password" erro={errosN.confirmacao} valor={formN.confirmacao} onValor={editarN('confirmacao')} />
        {alertaN && (
          <p className="config-alerta" role="alert">
            {alertaN}
          </p>
        )}
        <button type="submit" className="botao botao-principal">
          Criar conta
        </button>
      </form>
    </section>
  )
}

const camposDaMarca = (m) => ({
  nome: m.nome,
  lema: m.lema,
  whatsapp1: m.whatsapp1 || '',
  whatsapp2: m.whatsapp2 || '',
  instagram: m.instagram || '',
  cor: m.cor,
})

const lerComoEndereco = (blob) =>
  new Promise((ok, falha) => {
    const leitor = new FileReader()
    leitor.onload = () => ok(leitor.result)
    leitor.onerror = falha
    leitor.readAsDataURL(blob)
  })

function IdentidadeMarca({ marca, onMarca }) {
  const [campos, setCampos] = useState(() => camposDaMarca(marca))
  const [erros, setErros] = useState({})
  const [logoEscolhida, setLogoEscolhida] = useState(null)
  const [erroLogo, setErroLogo] = useState('')
  const [confirmando, setConfirmando] = useState(false)
  const [aviso, setAviso] = useState('')
  const arquivo = useRef(null)

  const ids = { nome: 'marca-nome', lema: 'marca-lema', whatsapp1: 'marca-whatsapp1', whatsapp2: 'marca-whatsapp2', instagram: 'marca-instagram' }

  useEffect(() => {
    if (confirmando) document.getElementById('marca-restaurar-cancelar')?.focus()
  }, [confirmando])

  const editar = (campo) => (v) => {
    setCampos((c) => ({ ...c, [campo]: v }))
    setErros((e) => ({ ...e, [campo]: '' }))
    setAviso('')
  }

  const escolher = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    setAviso('')
    if (!f) return
    const buffer = await f.arrayBuffer()
    const tipo = tipoDaImagem(new Uint8Array(buffer.slice(0, 12)))
    if (!tipo) return setErroLogo('Envie uma imagem PNG, JPEG ou WebP.')
    if (f.size > LOGO_MAX_BYTES) return setErroLogo('A imagem pode ter no máximo 1 MB.')
    setErroLogo('')
    setLogoEscolhida(await lerComoEndereco(new Blob([buffer], { type: tipo })))
  }

  const salvar = (e) => {
    e.preventDefault()
    setAviso('')
    const r = validarMarca(campos)
    setErros(r.erros)
    if (temErro(r.erros)) return focarPrimeiro(r.erros, ids)
    onMarca({ ...r.marca, logo: logoEscolhida || marca.logo || null })
    setCampos(camposDaMarca(r.marca))
    setLogoEscolhida(null)
    setErroLogo('')
    setAviso('Identidade salva.')
  }

  const restaurar = () => {
    onMarca(null)
    setCampos(camposDaMarca(MARCA_PADRAO))
    setErros({})
    setLogoEscolhida(null)
    setErroLogo('')
    setConfirmando(false)
    setAviso('Identidade padrão restaurada.')
  }

  return (
    <section className="cartao config-secao" aria-labelledby="config-identidade">
      <h3 id="config-identidade">Identidade da marca</h3>
      <Aviso texto={aviso} />
      <form className="config-secao" onSubmit={salvar} noValidate>
        <div className="campo">
          <span className="rotulo">Logo</span>
          <div className="config-logo">
            {logoEscolhida ? (
              <img src={logoEscolhida} alt="Prévia da nova logo" />
            ) : (
              <img src={urlLogo(marca)} alt="Logo atual" />
            )}
            <button
              type="button"
              className="botao botao-contorno"
              aria-describedby={erroLogo ? 'marca-logo-erro' : undefined}
              onClick={() => arquivo.current?.click()}
            >
              Escolher imagem
            </button>
            <input
              ref={arquivo}
              className="config-arquivo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              tabIndex={-1}
              aria-hidden="true"
              onChange={escolher}
            />
          </div>
          {erroLogo && (
            <p className="erro" id="marca-logo-erro">
              {erroLogo}
            </p>
          )}
        </div>
        <div className="config-forms">
          <Campo id={ids.nome} rotulo="Nome da marca" erro={erros.nome} valor={campos.nome} onValor={editar('nome')} />
          <Campo id={ids.lema} rotulo="Lema" erro={erros.lema} valor={campos.lema} onValor={editar('lema')} />
          <Campo id={ids.whatsapp1} rotulo="WhatsApp 1 (opcional)" inputMode="numeric" erro={erros.whatsapp1} valor={campos.whatsapp1} onValor={editar('whatsapp1')} />
          <Campo id={ids.whatsapp2} rotulo="WhatsApp 2 (opcional)" inputMode="numeric" erro={erros.whatsapp2} valor={campos.whatsapp2} onValor={editar('whatsapp2')} />
          <Campo id={ids.instagram} rotulo="Instagram (opcional)" erro={erros.instagram} valor={campos.instagram} onValor={editar('instagram')} />
        </div>
        <fieldset className="config-cores">
          <legend>Cor principal</legend>
          {CORES.map((c) => (
            <label key={c.codigo} className="config-cor">
              <input
                type="radio"
                name="marca-cor"
                value={c.codigo}
                checked={campos.cor === c.codigo}
                onChange={() => editar('cor')(c.codigo)}
              />
              <span className="config-amostra" aria-hidden="true">
                <span style={{ background: c.principal }} />
                <span style={{ background: c.escuro }} />
              </span>
              {c.nome}
            </label>
          ))}
        </fieldset>
        {erros.cor && <p className="erro">{erros.cor}</p>}
        <div className="config-acoes">
          <button type="submit" className="botao botao-principal">
            Salvar identidade
          </button>
          <button
            type="button"
            className="botao botao-contorno"
            onClick={() => {
              setAviso('')
              setConfirmando(true)
            }}
          >
            Restaurar padrão
          </button>
        </div>
      </form>
      {confirmando && (
        <div className="config-confirmacao">
          <p>Restaurar a identidade padrão? A logo, o nome, o lema, os contatos e a cor voltam aos originais.</p>
          <div className="config-acoes">
            <button type="button" id="marca-restaurar-cancelar" className="botao botao-contorno" onClick={() => setConfirmando(false)}>
              Cancelar
            </button>
            <button type="button" className="botao botao-principal" onClick={restaurar}>
              Restaurar
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default function Configuracao({ conta, contas, onSalvarContas, onUsuarioAlterado, marca, onMarca }) {
  const titulo = useRef(null)
  useEffect(() => {
    titulo.current?.focus()
  }, [])

  return (
    <div className="config">
      <h2 className="titulo-secao config-titulo" tabIndex={-1} ref={titulo}>
        Configuração
      </h2>
      <MinhaConta conta={conta} contas={contas} onSalvarContas={onSalvarContas} onUsuarioAlterado={onUsuarioAlterado} />
      <ContasAdministrador conta={conta} contas={contas} onSalvarContas={onSalvarContas} />
      <IdentidadeMarca marca={marca} onMarca={onMarca} />
    </div>
  )
}
