import { brl, calcular, dataCurta, dataHora, dataIso } from '../utils.js'

export default function Painel({ dia, onFechar }) {
  const r = calcular(dia)
  const antigo = dataIso(dia.inicio) < dataIso(new Date().toISOString())
  const vazio = dia.movs.length === 0
  const negativo = r.gaveta < 0
  return (
    <section className="painel">
      <div className="painel-topo cartao">
        <div>
          <div className="selo-aberto">{antigo ? 'Dia em andamento' : 'Vendas de hoje'}</div>
          <p className="texto-suave">Dia em andamento desde {dataHora(dia.inicio)}</p>
        </div>
        <div className="painel-acao">
          <button type="button" className="botao botao-perigo" onClick={onFechar} disabled={vazio}>
            Fechar o caixa do dia
          </button>
          {vazio && <span className="painel-dica">Não há lançamentos para fechar.</span>}
        </div>
      </div>

      {antigo && (
        <div className="aviso-atencao" role="alert">
          Este dia começou em {dataCurta(dia.inicio)} e ainda não foi fechado. Feche o caixa do dia para começar um
          novo.
        </div>
      )}

      <div className="grade-kpi">
        <div className={`kpi kpi-destaque ${negativo ? 'kpi-negativo' : ''}`}>
          <span className="kpi-rotulo">Dinheiro em gaveta</span>
          <strong className="kpi-valor">{brl(r.gaveta)}</strong>
          {negativo && (
            <span className="kpi-aviso">Atenção: o dinheiro em gaveta ficou negativo. Confira os lançamentos.</span>
          )}
          <span className="kpi-nota">
            Vendas em dinheiro {brl(r.vendasDinheiro)} menos saídas da gaveta, com sangrias, {brl(r.saidasGaveta)}
          </span>
        </div>
        <div className="kpi">
          <span className="kpi-rotulo">Recebimentos digitais</span>
          <strong className="kpi-valor">{brl(r.digitais)}</strong>
          <ul className="kpi-lista">
            {r.porForma
              .filter((p) => p.total > 0)
              .map((p) => (
                <li key={p.forma}>
                  <span>{p.forma}</span>
                  <span>{brl(p.total)}</span>
                </li>
              ))}
            {r.digitais === 0 && <li className="vazio">Nada recebido ainda</li>}
          </ul>
        </div>
        <div className="kpi">
          <span className="kpi-rotulo">Total de entradas</span>
          <strong className="kpi-valor positivo">{brl(r.entradas)}</strong>
        </div>
        <div className="kpi">
          <span className="kpi-rotulo">Despesas</span>
          <strong className="kpi-valor negativo">{brl(r.despesas)}</strong>
          <span className="kpi-nota">Motoboy, insumos e outros gastos</span>
        </div>
        <div className="kpi">
          <span className="kpi-rotulo">Sangrias</span>
          <strong className="kpi-valor">{brl(r.sangrias)}</strong>
          <span className="kpi-nota">Retirada de dinheiro, não entra no resultado</span>
        </div>
        <div className={`kpi ${r.resultado < 0 ? 'kpi-alerta' : ''}`}>
          <span className="kpi-rotulo">Resultado do dia</span>
          <strong className={`kpi-valor ${r.resultado < 0 ? 'negativo' : 'positivo'}`}>{brl(r.resultado)}</strong>
          {r.resultado < 0 && <span className="kpi-aviso">Atenção: o resultado do dia está negativo.</span>}
          <span className="kpi-nota">Entradas menos despesas</span>
        </div>
      </div>
    </section>
  )
}
