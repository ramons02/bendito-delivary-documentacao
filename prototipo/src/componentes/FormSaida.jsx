import { useState } from 'react'
import { CATEGORIAS, ORIGENS } from '../dados.js'
import { parseValor } from '../utils.js'
import CampoValor from './CampoValor.jsx'
import Opcoes from './Opcoes.jsx'

const GAVETA = 'Dinheiro da gaveta'

export default function FormSaida({ onConfirmar }) {
  const [valor, setValor] = useState('')
  const [categoria, setCategoria] = useState('')
  const [origem, setOrigem] = useState('')
  const [descricao, setDescricao] = useState('')
  const [erros, setErros] = useState({})

  const sangria = categoria === 'Sangria'
  const origemEfetiva = sangria ? GAVETA : origem

  const escolherCategoria = (c) => {
    setCategoria(c)
    if (c === 'Sangria') setOrigem(GAVETA)
    setErros((e) => ({ ...e, categoria: '' }))
  }

  const enviar = (e) => {
    e.preventDefault()
    const v = parseValor(valor)
    const novos = {}
    if (Number.isNaN(v) || v <= 0) novos.valor = 'Informe um valor maior que zero.'
    if (!categoria) novos.categoria = 'Escolha a categoria da saída.'
    if (!origemEfetiva) novos.origem = 'Escolha de onde saiu o dinheiro.'
    setErros(novos)
    if (Object.keys(novos).length) return
    onConfirmar({ tipo: 'saida', valor: v, categoria, origem: origemEfetiva, descricao: descricao.trim() })
    setValor('')
    setCategoria('')
    setOrigem('')
    setDescricao('')
    setErros({})
  }

  return (
    <form className="form" onSubmit={enviar} noValidate>
      <CampoValor
        id="saida-valor"
        rotulo="Valor da saída"
        valor={valor}
        onChange={(x) => {
          setValor(x)
          setErros((e) => ({ ...e, valor: '' }))
        }}
        erro={erros.valor}
      />
      <Opcoes
        rotulo="Categoria"
        opcoes={CATEGORIAS}
        valor={categoria}
        onChange={escolherCategoria}
        erro={erros.categoria}
      />
      <Opcoes
        rotulo="Origem do recurso"
        opcoes={ORIGENS}
        valor={origemEfetiva}
        travadas={sangria ? ORIGENS.filter((o) => o !== GAVETA) : []}
        onChange={(x) => {
          setOrigem(x)
          setErros((e) => ({ ...e, origem: '' }))
        }}
        erro={erros.origem}
      />
      {sangria && <p className="texto-suave">Sangria sempre sai do dinheiro da gaveta.</p>}
      <div className="campo">
        <label htmlFor="saida-desc">Descrição (opcional)</label>
        <input
          id="saida-desc"
          className="texto"
          maxLength={80}
          placeholder="Ex.: botijão de gás"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />
      </div>
      <button type="submit" className="botao botao-secundario botao-grande">
        Registrar saída
      </button>
    </form>
  )
}
