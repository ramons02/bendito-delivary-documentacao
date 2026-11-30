import { arred, brl, parseValor } from '../utils.js'
import CampoValor from './CampoValor.jsx'

const NOTAS = [10, 20, 50, 100, 200]

// Valor recebido do cliente, atalhos de nota e troco a devolver para pagamentos em dinheiro.
export default function BlocoTroco({ id, total, recebido, onRecebido, erro }) {
  const r = parseValor(recebido)
  const totalOk = Number.isFinite(total) && total > 0
  const troco = totalOk && !Number.isNaN(r) ? arred(r - total) : null
  const preencher = (n) => onRecebido(String(n).replace('.', ','))

  return (
    <div className="troco">
      <CampoValor id={id} rotulo="Valor recebido do cliente" valor={recebido} onChange={onRecebido} erro={erro} />
      <div className="atalhos">
        {totalOk && (
          <button type="button" className="atalho" onClick={() => preencher(total)}>
            Valor exato
          </button>
        )}
        {NOTAS.map((n) => (
          <button key={n} type="button" className="atalho" onClick={() => preencher(n)}>
            {brl(n)}
          </button>
        ))}
      </div>
      <div className={`troco-resultado ${troco !== null && troco < 0 ? 'insuficiente' : ''}`} aria-live="polite">
        {troco === null && <span>Informe o valor da venda e o valor recebido para ver o troco.</span>}
        {troco !== null && troco < 0 && <span>Faltam {brl(Math.abs(troco))} para cobrir a venda.</span>}
        {troco === 0 && <span>Sem troco para devolver.</span>}
        {troco !== null && troco > 0 && (
          <>
            <span>Troco a devolver</span>
            <strong>{brl(troco)}</strong>
          </>
        )}
      </div>
    </div>
  )
}
