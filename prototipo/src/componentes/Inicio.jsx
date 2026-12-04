import { altLogo, contatosDaMarca, urlLogo, useMarca } from '../marca.js'

const tracos = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

const ICONES = {
  vendas: (
    <svg viewBox="0 0 24 24" {...tracos}>
      <path d="M6 7h12l-1 13H7L6 7z" />
      <path d="M9 7a3 3 0 0 1 6 0" />
    </svg>
  ),
  saidas: (
    <svg viewBox="0 0 24 24" {...tracos}>
      <path d="M7 17L17 7" />
      <path d="M8 7h9v9" />
    </svg>
  ),
  troco: (
    <svg viewBox="0 0 24 24" {...tracos}>
      <circle cx="12" cy="12" r="8" />
      <path d="M14.5 9.5c-.5-.8-1.4-1.2-2.5-1.2-1.4 0-2.4.7-2.4 1.8 0 2.5 5 1.2 5 3.7 0 1.1-1.1 1.9-2.6 1.9-1.1 0-2.1-.4-2.6-1.3M12 6.5v2M12 15.5v2" />
    </svg>
  ),
  fechamento: (
    <svg viewBox="0 0 24 24" {...tracos}>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <path d="M12 14v2" />
    </svg>
  ),
  historico: (
    <svg viewBox="0 0 24 24" {...tracos}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  ),
  relatorios: (
    <svg viewBox="0 0 24 24" {...tracos}>
      <path d="M7 3h7l4 4v14H7V3z" />
      <path d="M14 3v4h4M10 13h5M10 17h5" />
    </svg>
  ),
}

const CATEGORIAS = [
  ['vendas', 'Vendas'],
  ['saidas', 'Saídas'],
  ['troco', 'Troco'],
  ['fechamento', 'Fechamento'],
  ['historico', 'Histórico'],
  ['relatorios', 'Relatórios'],
]

const CANAIS = ['WhatsApp/Balcão', 'Telefone', 'iFood', 'App Próprio', 'Rappi/Outros']

export default function Inicio({ onEntrar }) {
  const marca = useMarca()
  const logo = urlLogo(marca)
  const contatos = contatosDaMarca(marca)
  return (
    <div className="ini">
      <header className="ini-topo">
        <div className="ini-miolo ini-topo-linha">
          <a className="ini-marca" href="#inicio" aria-label={`${marca.nome}, início`}>
            <img src={logo} alt="" />
            <span>{marca.nome}</span>
          </a>
          <nav className="ini-nav" aria-label="Seções da página">
            <a href="#recursos">O que você controla</a>
            <a href="#canais">Canais</a>
          </nav>
          <button type="button" className="ini-botao ini-botao-contorno" onClick={onEntrar}>
            Entrar
          </button>
        </div>
      </header>

      <main id="inicio">
        <section className="ini-hero">
          <div className="ini-miolo ini-hero-grade">
            <div className="ini-hero-texto">
              <p className="ini-lema">{marca.lema}</p>
              <h1>
                Seu caixa de delivery, <span>simples</span> como pedir uma marmita.
              </h1>
              <p className="ini-hero-sub">
                Vendas, saídas, troco e fechamento do dia em um só lugar, pensado para o balcão e para o celular.
              </p>
              <div className="ini-busca">
                <span className="ini-busca-texto">Acesse o caixa do {marca.nome}</span>
                <button type="button" className="ini-botao" onClick={onEntrar}>
                  Entrar
                </button>
              </div>
            </div>
            <div className="ini-hero-imagem">
              <img src={logo} alt={altLogo(marca)} />
            </div>
          </div>
        </section>

        <section id="recursos" className="ini-secao">
          <div className="ini-miolo">
            <h2 className="ini-titulo">O que você controla</h2>
            <ul className="ini-categorias">
              {CATEGORIAS.map(([chave, nome]) => (
                <li key={chave}>
                  <span className="ini-categoria-icone">{ICONES[chave]}</span>
                  <span className="ini-categoria-nome">{nome}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="ini-secao">
          <div className="ini-miolo ini-banners">
            <article className="ini-banner laranja">
              <h3>Venda registrada em segundos</h3>
              <p>Valor, canal e forma de pagamento. Pagou em dinheiro? O troco aparece na hora.</p>
              <span className="ini-banner-icone">{ICONES.vendas}</span>
            </article>
            <article className="ini-banner dourado">
              <h3>A gaveta sempre conta a verdade</h3>
              <p>Motoboy, compra de última hora e sangria, tudo com a origem do dinheiro.</p>
              <span className="ini-banner-icone">{ICONES.saidas}</span>
            </article>
            <article className="ini-banner vermelho">
              <h3>Fechamento sem susto</h3>
              <p>Conte a gaveta no fim do dia e veja se deu sobra, falta ou se bateu certinho.</p>
              <span className="ini-banner-icone">{ICONES.fechamento}</span>
            </article>
          </div>
        </section>

        <section id="canais" className="ini-secao">
          <div className="ini-miolo">
            <h2 className="ini-titulo">Todos os seus canais, um só caixa</h2>
            <p className="ini-texto">
              Acompanhe de onde vem cada pedido e como foi pago, sem planilha e sem caderno.
            </p>
            <ul className="ini-canais">
              {CANAIS.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="ini-secao">
          <div className="ini-miolo">
            <div className="ini-chamada">
              <div>
                <h2>Pronto para o movimento?</h2>
                <p>Entre e comece a lançar as vendas do dia.</p>
              </div>
              <button type="button" className="ini-botao ini-botao-claro" onClick={onEntrar}>
                Entrar no sistema
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="ini-rodape">
        <div className="ini-miolo ini-rodape-linha">
          <div className="ini-marca ini-marca-rodape">
            <img src={logo} alt="" />
            <div>
              <strong>{marca.nome}</strong>
              <span>{marca.lema}</span>
            </div>
          </div>
          {contatos.length > 0 && (
            <div className="ini-contatos">
              {contatos.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
          )}
        </div>
      </footer>
    </div>
  )
}
