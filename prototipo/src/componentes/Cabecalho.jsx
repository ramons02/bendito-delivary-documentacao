import { altLogo, urlLogo, useMarca } from '../marca.js'

export default function Cabecalho({ aba, onAba, onSair }) {
  const marca = useMarca()
  return (
    <header className="cabecalho">
      <div className="cabecalho-marca">
        <img className="cabecalho-logo" src={urlLogo(marca)} alt={altLogo(marca)} />
        <div>
          <div className="marca-nome">{marca.nome}</div>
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
        <button
          type="button"
          className={`aba ${aba === 'configuracao' ? 'ativa' : ''}`}
          aria-current={aba === 'configuracao' ? 'page' : undefined}
          onClick={() => {
            if (aba !== 'configuracao') onAba('configuracao')
          }}
        >
          Configuração
        </button>
        <span className="usuario">Administrador</span>
        <button type="button" className="botao botao-contorno botao-mini" onClick={onSair}>
          Sair
        </button>
      </nav>
    </header>
  )
}
