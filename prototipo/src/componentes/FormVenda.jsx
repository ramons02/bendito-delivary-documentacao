import { useState } from 'react'
import { CANAIS, PAGAMENTOS } from '../dados.js'
import { arred, parseValor } from '../utils.js'
import BlocoTroco from './BlocoTroco.jsx'
import CampoValor from './CampoValor.jsx'
import Opcoes from './Opcoes.jsx'

export default function FormVenda({ onConfirmar }) {
  const [valor, setValor] = useState('')
  const [canal, setCanal] = useState('')
  const [pagamento, setPagamento] = useState('')
  const [recebido, setRecebido] = useState('')
  const [descricao, setDescricao] = useState('')
  const [erros, setErros] = useState({})

  const v = parseValor(valor)
  const r = parseValor(recebido)
  const emDinheiro = pagamento === 'Dinheiro'
  const valorOk = !Number.isNaN(v) && v > 0
  const recebidoOk = !Number.isNaN(r)

  const limpar = () => {
    setValor('')
    setCanal('')
    setPagamento('')
    setRecebido('')
    setDescricao('')
    setErros({})
  }

  const enviar = (e) => {
    e.preventDefault()
    const novos = {}
    if (!valorOk) novos.valor = 'Informe um valor maior que zero.'
    if (!canal) novos.canal = 'Escolha o canal de venda.'
    if (!pagamento) novos.pagamento = 'Escolha a forma de pagamento.'
    if (emDinheiro) {
      if (!recebidoOk) novos.recebido = 'Informe quanto o cliente entregou, em reais.'
      else if (valorOk && r < v) novos.recebido = 'O valor recebido é menor que o valor da venda.'
    }
    setErros(novos)
    if (Object.keys(novos).length) return
    onConfirmar({
      tipo: 'venda',
      valor: v,
      canal,
      pagamento,
      descricao: descricao.trim(),
      ...(emDinheiro ? { recebido: r, troco: arred(r - v) } : {}),
    })
    limpar()
  }

  return (
    <form className="form" onSubmit={enviar} noValidate>
      <CampoValor
        id="venda-valor"
        rotulo="Valor da venda"
        valor={valor}
        onChange={(x) => {
          setValor(x)
          setErros((e) => ({ ...e, valor: '' }))
        }}
        erro={erros.valor}
      />
      <Opcoes
        rotulo="Canal de venda"
        opcoes={CANAIS}
        valor={canal}
        onChange={(x) => {
          setCanal(x)
          setErros((e) => ({ ...e, canal: '' }))
        }}
        erro={erros.canal}
      />
      <Opcoes
        rotulo="Forma de pagamento"
        opcoes={PAGAMENTOS}
        valor={pagamento}
        onChange={(x) => {
          setPagamento(x)
          if (x !== 'Dinheiro') setRecebido('')
          setErros((e) => ({ ...e, pagamento: '', recebido: '' }))
        }}
        erro={erros.pagamento}
      />

      {emDinheiro && (
        <BlocoTroco
          id="venda-recebido"
          total={valorOk ? v : NaN}
          recebido={recebido}
          onRecebido={(x) => {
            setRecebido(x)
            setErros((e) => ({ ...e, recebido: '' }))
          }}
          erro={erros.recebido}
        />
      )}

      <div className="campo">
        <label htmlFor="venda-desc">Pedido ou observação (opcional)</label>
        <input
          id="venda-desc"
          className="texto"
          maxLength={80}
          placeholder="Ex.: duas marmitas grandes"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />
      </div>

      <button type="submit" className="botao botao-principal botao-grande">
        Registrar venda
      </button>
    </form>
  )
}
