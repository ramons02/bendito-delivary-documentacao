import { useState } from 'react'
import { ETAPAS_WHATSAPP, formatarTelefone, linkWhatsApp, mensagemPedido, textoComanda } from '../utils.js'
import BotaoCopiar from './BotaoCopiar.jsx'
import { useMarca } from '../marca.js'

export default function AvisoWhatsApp({ pedido }) {
  const marca = useMarca()
  const [etapa, setEtapa] = useState('recebido')
  const texto = mensagemPedido(pedido, etapa, marca)

  return (
    <section className="whats nao-imprimir" aria-label="WhatsApp">
      <h3 className="whats-titulo">WhatsApp</h3>
      <div className="whats-etapas" role="radiogroup" aria-label="Mensagem para o cliente">
        {ETAPAS_WHATSAPP.map((e) => (
          <button
            key={e.chave}
            type="button"
            role="radio"
            aria-checked={etapa === e.chave}
            className={`atalho ${etapa === e.chave ? 'ativo' : ''}`}
            onClick={() => setEtapa(e.chave)}
          >
            {e.rotulo}
          </button>
        ))}
      </div>
      <pre className="whats-previa">{texto}</pre>
      {pedido.telefone ? (
        <p className="texto-suave whats-fone">Cliente: {formatarTelefone(pedido.telefone)}</p>
      ) : (
        <p className="texto-suave whats-fone">Este pedido não tem telefone. Copie a mensagem e cole na conversa.</p>
      )}
      <div className="whats-acoes">
        {pedido.telefone && (
          <a
            className="botao botao-mini botao-principal"
            href={linkWhatsApp(pedido.telefone, texto)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Abrir no WhatsApp
          </a>
        )}
        <BotaoCopiar texto={texto} rotulo="Copiar mensagem" />
        <BotaoCopiar texto={textoComanda(pedido)} rotulo="Copiar comanda em texto" />
      </div>
    </section>
  )
}
