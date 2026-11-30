import { brl } from '../utils.js'

export default function ItensVendidos({ itens }) {
  if (itens.length === 0) return <p className="vazio-bloco">Ainda não há itens vendidos.</p>
  const totalQtd = itens.reduce((s, i) => s + i.qtd, 0)
  return (
    <div className="tabela-rolagem">
      <table className="tabela tabela-itens">
        <thead>
          <tr>
            <th>Item</th>
            <th className="num">Quantidade</th>
            <th className="num">Valor</th>
          </tr>
        </thead>
        <tbody>
          {itens.map((i) => (
            <tr key={i.nome}>
              <td>{i.nome}</td>
              <td className="num">{i.qtd}</td>
              <td className="num">{brl(i.valor)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th>Total de itens</th>
            <th className="num">{totalQtd}</th>
            <th className="num">{brl(itens.reduce((s, i) => s + i.valor, 0))}</th>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
