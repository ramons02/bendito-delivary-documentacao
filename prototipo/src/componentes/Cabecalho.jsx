export default function Cabecalho({ aba, onAba, onSair }) {
  return (
    <header className="cabecalho">
      <div className="cabecalho-marca">
        <img className="cabecalho-logo" src="/logo.jpeg" alt="Bendito Fogão Marmitaria Delivery" />
        <div>
          <div className="marca-nome">Bendito Fogão</div>
          <div className="marca-sub">Controle de caixa</div>
        </div>
      </div>
      <nav className="abas" aria-label="Seções">
        <button
          type="button"
          className={`aba ${aba === 'caixa' ? 'ativa' : ''}`}
          onClick={() => onAba('caixa')}
        >
          Vendas do dia
        </button>
        <button
          type="button"
          className={`aba ${aba === 'pedidos' ? 'ativa' : ''}`}
          onClick={() => onAba('pedidos')}
        >
          Pedidos
        </button>
        <button
          type="button"
          className={`aba ${aba === 'cardapio' ? 'ativa' : ''}`}
          onClick={() => onAba('cardapio')}
        >
          Cardápio
        </button>
        <button
          type="button"
          className={`aba ${aba === 'historico' ? 'ativa' : ''}`}
          onClick={() => onAba('historico')}
        >
          Histórico
        </button>
        <span className="usuario">Administrador</span>
        <button type="button" className="botao botao-contorno botao-mini" onClick={onSair}>
          Sair
        </button>
      </nav>
    </header>
  )
}
