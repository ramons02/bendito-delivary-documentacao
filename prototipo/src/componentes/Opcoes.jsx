export default function Opcoes({ rotulo, opcoes, valor, onChange, erro, travadas = [] }) {
  return (
    <div className={`campo ${erro ? 'com-erro' : ''}`}>
      <span className="rotulo">{rotulo}</span>
      <div className="opcoes" role="radiogroup" aria-label={rotulo}>
        {opcoes.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={valor === o}
            disabled={travadas.includes(o)}
            className={`opcao ${valor === o ? 'marcada' : ''}`}
            onClick={() => onChange(o)}
          >
            {o}
          </button>
        ))}
      </div>
      {erro && <p className="erro">{erro}</p>}
    </div>
  )
}
