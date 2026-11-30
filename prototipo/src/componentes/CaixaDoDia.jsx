import { useState } from 'react'
import Painel from './Painel.jsx'
import Lancar from './Lancar.jsx'
import ListaMovimentos from './ListaMovimentos.jsx'
import Fechamento from './Fechamento.jsx'

export default function CaixaDoDia({ dia, onLancar, onEstornar, onEncerrar }) {
  const [fechando, setFechando] = useState(false)

  return (
    <>
      <Painel dia={dia} onFechar={() => setFechando(true)} />
      <div className="duas-colunas">
        <Lancar onLancar={onLancar} />
        <section className="cartao">
          <h2 className="titulo-secao">Movimentações do dia</h2>
          <ListaMovimentos movs={dia.movs} onEstornar={onEstornar} />
        </section>
      </div>
      {fechando && (
        <Fechamento
          dia={dia}
          onCancelar={() => setFechando(false)}
          onEncerrar={(r) => {
            setFechando(false)
            onEncerrar(r)
          }}
        />
      )}
    </>
  )
}
