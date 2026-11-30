export default function CampoValor({ id, rotulo, valor, onChange, erro, autoFocus, placeholder = '0,00' }) {
  return (
    <div className={`campo ${erro ? 'com-erro' : ''}`}>
      <label htmlFor={id}>{rotulo}</label>
      <div className="entrada-valor">
        <span>R$</span>
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder={placeholder}
          value={valor}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {erro && <p className="erro">{erro}</p>}
    </div>
  )
}
