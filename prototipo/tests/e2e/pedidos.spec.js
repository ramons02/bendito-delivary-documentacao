import { test, expect } from '@playwright/test'
import { abrirSistema, brl, dadosBase, diaDeHoje, estado, irParaAba, kpi, saida, valorKpi, venda } from './apoio.js'

const formPedido = (page) => page.locator('form', { hasText: 'Pedido atual' })
const cupom = (page) => page.getByRole('dialog', { name: /^Pedido \d+$/ })
const pedidoNaLista = (page, numero) => page.locator('.lista-pedidos li', { hasText: `Pedido ${numero}` })

async function adicionar(page, nome, vezes = 1) {
  for (let i = 0; i < vezes; i++) {
    await page.locator('.botao-item', { has: page.locator('.botao-item-nome', { hasText: new RegExp(`^${nome}$`) }) }).click()
  }
}

async function montarEEnviar(page, { cliente = 'Maria', telefone, itens = [['Marmita grande', 1]], canal = 'WhatsApp/Balcão', pagamento = 'PIX', recebido, obs } = {}) {
  for (const [nome, vezes] of itens) await adicionar(page, nome, vezes)
  const f = formPedido(page)
  await f.getByLabel('Nome do cliente').fill(cliente)
  if (telefone) await f.getByLabel(/Telefone com DDD/).fill(telefone)
  if (obs) await f.getByLabel('Observação (opcional)').fill(obs)
  await f.getByRole('radio', { name: canal, exact: true }).click()
  await f.getByRole('radio', { name: pagamento, exact: true }).click()
  if (recebido !== undefined) await f.getByLabel('Valor recebido do cliente').fill(recebido)
  await f.getByRole('button', { name: 'Registrar pedido' }).click()
}

const fecharCupom = (page) => cupom(page).getByRole('button', { name: 'Fechar', exact: true }).click()

test.describe('Montar e registrar pedido', () => {
  test('monta o pedido com itens ativos, ajusta quantidades e calcula o total', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await expect(page.locator('.grade-itens')).not.toContainText('Prato antigo')
    await adicionar(page, 'Marmita grande', 2)
    await adicionar(page, 'Suco natural')
    await expect(page.locator('.total-pedido strong')).toHaveText(brl(64))
    await expect(page.getByLabel('Quantidade de Marmita grande')).toHaveText('2')
    await page.getByRole('button', { name: 'Aumentar Suco natural' }).click()
    await expect(page.locator('.total-pedido strong')).toHaveText(brl(72))
    await page.getByRole('button', { name: 'Diminuir Marmita grande' }).click()
    await expect(page.locator('.total-pedido strong')).toHaveText(brl(44))
    await page.getByRole('button', { name: 'Diminuir Suco natural' }).click()
    await page.getByRole('button', { name: 'Diminuir Suco natural' }).click()
    await expect(page.getByLabel('Quantidade de Suco natural')).toHaveCount(0)
    await page.getByRole('button', { name: 'Remover Marmita grande' }).click()
    await expect(page.locator('.total-pedido strong')).toHaveText(brl(0))
    await expect(page.getByText('Toque em um item do cardápio para adicionar.')).toBeVisible()
  })

  test('a busca filtra os itens sem acento nem caixa', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await page.getByLabel('Buscar item').fill('REFRIGER')
    await expect(page.locator('.grade-itens li')).toHaveCount(1)
    await page.getByLabel('Buscar item').fill('zzz')
    await expect(page.getByText('Nenhum item combina com a busca.')).toBeVisible()
  })

  test('exige nome do cliente, ao menos um item, canal e forma de pagamento', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await formPedido(page).getByRole('button', { name: 'Registrar pedido' }).click()
    const f = formPedido(page)
    await expect(f).toContainText('Informe o nome do cliente.')
    await expect(f).toContainText('Adicione ao menos um item ao pedido.')
    await expect(f).toContainText('Escolha o canal de venda.')
    await expect(f).toContainText('Escolha a forma de pagamento.')
    await expect(page.getByText('Ainda não houve pedidos hoje.')).toBeVisible()
    await expect(cupom(page)).toHaveCount(0)
  })

  test('pedido em dinheiro com valor insuficiente é recusado e com troco registra recebido', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await adicionar(page, 'Marmita grande')
    const f = formPedido(page)
    await f.getByLabel('Nome do cliente').fill('Paulo')
    await f.getByRole('radio', { name: 'iFood', exact: true }).click()
    await f.getByRole('radio', { name: 'Dinheiro', exact: true }).click()
    await f.getByLabel('Valor recebido do cliente').fill('20')
    await expect(f.locator('.troco-resultado')).toContainText(`Faltam ${brl(8)}`)
    await f.getByRole('button', { name: 'Registrar pedido' }).click()
    await expect(f).toContainText('O valor recebido é menor que o total do pedido.')
    await f.getByRole('button', { name: brl(50), exact: true }).click()
    await expect(f.locator('.troco-resultado strong')).toHaveText(brl(22))
    await f.getByRole('button', { name: 'Registrar pedido' }).click()
    await expect(cupom(page)).toBeVisible()
    await expect(cupom(page).locator('.cupom-dados')).toContainText(`Recebido${brl(50)}`)
    await expect(cupom(page).locator('.cupom-dados')).toContainText(`Troco${brl(22)}`)
  })

  test('pedido em dinheiro sem valor recebido pede quanto o cliente entregou e trocar a forma descarta o recebido', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await adicionar(page, 'Marmita grande')
    const f = formPedido(page)
    await f.getByLabel('Nome do cliente').fill('Paulo')
    await f.getByRole('radio', { name: 'iFood', exact: true }).click()
    await f.getByRole('radio', { name: 'Dinheiro', exact: true }).click()
    await f.getByRole('button', { name: 'Registrar pedido' }).click()
    await expect(f).toContainText('Informe quanto o cliente entregou, em reais.')
    await expect(cupom(page)).toHaveCount(0)
    await f.getByLabel('Valor recebido do cliente').fill('50')
    await f.getByRole('radio', { name: 'PIX', exact: true }).click()
    await expect(page.getByLabel('Valor recebido do cliente')).toHaveCount(0)
    await f.getByRole('radio', { name: 'Dinheiro', exact: true }).click()
    await expect(f.getByLabel('Valor recebido do cliente')).toHaveValue('')
    await expect(f).not.toContainText('Informe quanto o cliente entregou, em reais.')
  })

  test('registrar lança a venda no dia com número, cliente, canal e pagamento', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Maria', itens: [['Marmita grande', 2]], canal: 'iFood', pagamento: 'Cartão de Crédito' })
    await expect(cupom(page)).toBeVisible()
    await fecharCupom(page)
    await expect(pedidoNaLista(page, 1)).toContainText('Maria')
    await expect(pedidoNaLista(page, 1)).toContainText(brl(56))
    await expect(pedidoNaLista(page, 1)).toContainText('2 itens')
    await irParaAba(page, 'Vendas do dia')
    const mov = page.locator('ul.movs li').first()
    await expect(mov).toContainText('Pedido 1, Maria')
    await expect(mov).toContainText('iFood · Cartão de Crédito')
    await expect(valorKpi(page, 'Total de entradas')).toHaveText(brl(56))
    await expect(valorKpi(page, 'Recebimentos digitais')).toHaveText(brl(56))
  })

  test('o formulário é limpo depois de registrar', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page)
    await fecharCupom(page)
    await expect(formPedido(page).getByLabel('Nome do cliente')).toHaveValue('')
    await expect(page.getByText('Toque em um item do cardápio para adicionar.')).toBeVisible()
  })

  test('Limpar pedido zera o formulário', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await adicionar(page, 'Suco natural')
    await formPedido(page).getByLabel('Nome do cliente').fill('Joana')
    await formPedido(page).getByRole('button', { name: 'Limpar pedido' }).click()
    await expect(formPedido(page).getByLabel('Nome do cliente')).toHaveValue('')
    await expect(page.locator('.total-pedido strong')).toHaveText(brl(0))
  })
})

test.describe('Número sequencial por dia', () => {
  test('os pedidos do dia recebem 1, 2, 3 e o número recomeça em 1 no novo dia', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    for (const nome of ['Ana', 'Bia', 'Caio']) {
      await montarEEnviar(page, { cliente: nome })
      await fecharCupom(page)
    }
    await expect(pedidoNaLista(page, 1)).toContainText('Ana')
    await expect(pedidoNaLista(page, 2)).toContainText('Bia')
    await expect(pedidoNaLista(page, 3)).toContainText('Caio')

    await irParaAba(page, 'Vendas do dia')
    await page.getByRole('button', { name: 'Fechar o caixa do dia' }).click()
    const modal = page.getByRole('dialog', { name: 'Fechar o caixa do dia' })
    await modal.getByLabel('Dinheiro contado na gaveta').fill('0')
    await modal.getByRole('button', { name: 'Conferir' }).click()
    await modal.getByRole('button', { name: 'Confirmar fechamento' }).click()

    await irParaAba(page, 'Pedidos')
    await expect(page.getByText('Ainda não houve pedidos hoje.')).toBeVisible()
    await montarEEnviar(page, { cliente: 'Duda' })
    await fecharCupom(page)
    await expect(pedidoNaLista(page, 1)).toContainText('Duda')
    await expect(page.locator('.lista-pedidos li')).toHaveCount(1)
  })

  test('o número segue o maior do dia, mesmo com pedido cancelado', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana' })
    await fecharCupom(page)
    await pedidoNaLista(page, 1).getByRole('button', { name: 'Cancelar pedido' }).click()
    await pedidoNaLista(page, 1).getByRole('button', { name: 'Confirmar cancelamento' }).click()
    await montarEEnviar(page, { cliente: 'Bia' })
    await fecharCupom(page)
    await expect(pedidoNaLista(page, 2)).toContainText('Bia')
  })
})

test.describe('Cancelar pedido', () => {
  test('cancelar estorna a venda ligada, sai dos totais e dos itens vendidos', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana', itens: [['Marmita grande', 1]] })
    await fecharCupom(page)
    await montarEEnviar(page, { cliente: 'Bia', itens: [['Suco natural', 2]] })
    await fecharCupom(page)
    await expect(page.locator('.tabela-itens tbody tr')).toHaveCount(2)

    const alvo = pedidoNaLista(page, 1)
    await alvo.getByRole('button', { name: 'Cancelar pedido' }).click()
    await alvo.getByRole('button', { name: 'Voltar' }).click()
    await expect(alvo).not.toContainText('Cancelado')
    await alvo.getByRole('button', { name: 'Cancelar pedido' }).click()
    await alvo.getByRole('button', { name: 'Confirmar cancelamento' }).click()

    await expect(alvo).toContainText('Cancelado')
    await expect(alvo.getByRole('button', { name: 'WhatsApp' })).toHaveCount(0)
    await expect(alvo.getByRole('button', { name: 'Cancelar pedido' })).toHaveCount(0)
    await expect(page.locator('.tabela-itens tbody tr')).toHaveCount(1)
    await expect(page.locator('.tabela-itens tbody')).not.toContainText('Marmita grande')

    await irParaAba(page, 'Vendas do dia')
    await expect(valorKpi(page, 'Total de entradas')).toHaveText(brl(16))
    const estornada = page.locator('ul.movs li.estornada')
    await expect(estornada).toHaveCount(1)
    await expect(estornada).toContainText('Pedido 1, Ana')
    await expect(estornada).toContainText(/Estornada em \d{2}\/\d{2}\/\d{4} às \d{2}:\d{2}/)
  })

  test('a linha do pedido do dia usa o singular para um item e o plural para vários', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana', itens: [['Marmita grande', 1]] })
    await fecharCupom(page)
    await montarEEnviar(page, { cliente: 'Bia', itens: [['Suco natural', 2]] })
    await fecharCupom(page)
    await expect(pedidoNaLista(page, 1)).toContainText(/· 1 item ·/)
    await expect(pedidoNaLista(page, 1)).not.toContainText('1 itens')
    await expect(pedidoNaLista(page, 2)).toContainText(/· 2 itens ·/)
  })

  test('estornar a venda pela listagem de movimentações também cancela o pedido', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana' })
    await fecharCupom(page)
    await irParaAba(page, 'Vendas do dia')
    const mov = page.locator('ul.movs li', { hasText: 'Pedido 1, Ana' })
    await mov.getByRole('button', { name: 'Estornar', exact: true }).click()
    await mov.getByRole('button', { name: 'Confirmar estorno' }).click()
    await irParaAba(page, 'Pedidos')
    await expect(pedidoNaLista(page, 1)).toContainText('Cancelado')
    await expect(page.getByText('Ainda não há itens vendidos.')).toBeVisible()
  })

  test('pedido cancelado reabre o cupom marcado e sem opções de WhatsApp', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana', telefone: '(91) 98888-7777' })
    await fecharCupom(page)
    await pedidoNaLista(page, 1).getByRole('button', { name: 'Cancelar pedido' }).click()
    await pedidoNaLista(page, 1).getByRole('button', { name: 'Confirmar cancelamento' }).click()
    await pedidoNaLista(page, 1).getByRole('button', { name: 'Reimprimir' }).click()
    await expect(cupom(page)).toBeVisible()
    await expect(cupom(page)).toContainText('Pedido cancelado')
    await expect(cupom(page).getByRole('region', { name: 'WhatsApp' })).toHaveCount(0)
    await expect(cupom(page).getByRole('link', { name: 'Abrir no WhatsApp' })).toHaveCount(0)
  })
})

test.describe('Preço gravado no pedido', () => {
  test('mudar o preço no cardápio não altera pedidos já emitidos', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana', itens: [['Marmita grande', 1]] })
    await fecharCupom(page)

    await irParaAba(page, 'Cardápio')
    await page.locator('li.item-cardapio', { hasText: 'Marmita grande' }).getByRole('button', { name: 'Editar' }).click()
    await page.getByLabel('Preço').last().fill('35')
    await page.getByRole('button', { name: 'Salvar' }).click()

    await irParaAba(page, 'Pedidos')
    await pedidoNaLista(page, 1).getByRole('button', { name: 'Reimprimir' }).click()
    await expect(cupom(page).locator('.cupom-doc').first()).toContainText(brl(28))
    await expect(cupom(page).locator('.cupom-doc').first()).not.toContainText(brl(35))
    await fecharCupom(page)
    await expect(pedidoNaLista(page, 1)).toContainText(brl(28))

    await montarEEnviar(page, { cliente: 'Bia', itens: [['Marmita grande', 1]] })
    await fecharCupom(page)
    await expect(pedidoNaLista(page, 2)).toContainText(brl(35))
    const salvo = await estado(page)
    const precos = salvo.dia.pedidos.map((p) => [p.numero, p.itens[0].preco])
    expect(precos).toEqual(expect.arrayContaining([[1, 28], [2, 35]]))
  })

  test('item inativado continua no pedido antigo', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana', itens: [['Suco natural', 1]] })
    await fecharCupom(page)
    await irParaAba(page, 'Cardápio')
    await page.locator('li.item-cardapio', { hasText: 'Suco natural' }).getByRole('button', { name: 'Inativar' }).click()
    await irParaAba(page, 'Pedidos')
    await pedidoNaLista(page, 1).getByRole('button', { name: 'Reimprimir' }).click()
    await expect(cupom(page).locator('.cupom-itens')).toContainText('1 x Suco natural')
    await expect(page.locator('.tabela-itens tbody')).toContainText('Suco natural')
  })
})

test.describe('Cupom e comanda da cozinha', () => {
  async function pedidoComTudo(page) {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, {
      cliente: 'Ana Souza',
      telefone: '(91) 98888-7777',
      itens: [['Marmita grande', 2], ['Suco natural', 1]],
      canal: 'Telefone',
      pagamento: 'PIX',
      obs: 'sem pimenta',
    })
    await expect(cupom(page)).toBeVisible()
  }

  test('o cupom mostra número, cliente, itens com preço, total, canal, pagamento e observação', async ({ page }) => {
    await pedidoComTudo(page)
    const c = cupom(page).locator('article.cupom:not(.comanda)')
    await expect(c).toBeVisible()
    await expect(c).toContainText('Pedido 1')
    await expect(c).toContainText('Cliente: Ana Souza')
    await expect(c).toContainText(`2 x Marmita grande${brl(56)}`)
    await expect(c).toContainText(`1 x Suco natural${brl(8)}`)
    await expect(c.locator('.cupom-total')).toContainText(brl(64))
    await expect(c.locator('.cupom-dados')).toContainText('Telefone')
    await expect(c.locator('.cupom-dados')).toContainText('PIX')
    await expect(c).toContainText('Observação: sem pimenta')
    await expect(c).toContainText('Feito no dia, feito com amor!')
  })

  test('o cupom traz a data e a hora completas e o preço unitário em toda linha', async ({ page }) => {
    await pedidoComTudo(page)
    const c = cupom(page).locator('article.cupom:not(.comanda)')
    await expect(c.locator('.cupom-linha-forte')).toContainText(/Pedido 1\d{2}\/\d{2}\/\d{4} às \d{2}:\d{2}$/)
    await expect(c.locator('.cupom-linha-forte')).not.toContainText(',')
    const linhas = c.locator('.cupom-itens li')
    await expect(linhas).toHaveCount(2)
    await expect(linhas.nth(0).locator('.cupom-item-unit')).toHaveText(`${brl(28)} cada`)
    await expect(linhas.nth(1).locator('.cupom-item-unit')).toHaveText(`${brl(8)} cada`)
  })

  test('a comanda da cozinha mostra o necessário e nenhum preço nem forma de pagamento', async ({ page }) => {
    await pedidoComTudo(page)
    await cupom(page).getByRole('tab', { name: 'Comanda da cozinha' }).click()
    const c = cupom(page).locator('article.comanda')
    await expect(c).toBeVisible()
    await expect(cupom(page).locator('article.cupom:not(.comanda)')).toBeHidden()
    await expect(c).toContainText('Pedido 1')
    await expect(c).toContainText(/\d{2}\/\d{2}\/\d{4}/)
    await expect(c).toContainText(/\d{2}:\d{2}/)
    await expect(c.locator('.comanda-meta span').first()).toHaveText(/^\d{2}\/\d{2}\/\d{4} às \d{2}:\d{2}$/)
    await expect(c.locator('.comanda-meta')).not.toContainText(',')
    await expect(c).toContainText('Ana Souza')
    await expect(c).toContainText('Telefone')
    await expect(c).toContainText('Marmita grande')
    await expect(c).toContainText('Suco natural')
    await expect(c).toContainText('sem pimenta')
    const texto = await c.textContent()
    expect(texto).not.toMatch(/R\$/)
    expect(texto).not.toMatch(/PIX|Pagamento|Dinheiro|Cartão/)
    await cupom(page).getByRole('tab', { name: 'Cupom' }).click()
    await expect(cupom(page).locator('article.comanda')).toBeHidden()
  })

  test('o cupom traz uma linha por WhatsApp da marca, logo acima do lema', async ({ page }) => {
    await pedidoComTudo(page)
    const c = cupom(page).locator('article.cupom:not(.comanda)')
    await expect(c.locator('.cupom-contatos li')).toHaveText(['WhatsApp 62 99400-7655', 'WhatsApp 62 99323-9352'])
    const seguinte = await c.locator('.cupom-contatos').evaluate((e) => e.nextElementSibling.className)
    expect(seguinte).toBe('cupom-rodape')
    await expect(c).not.toContainText('@benditofogaocaseiro2026')
    expect(await cupom(page).locator('article.comanda').textContent()).not.toMatch(/WhatsApp 62|Bendito Fogão|Feito no dia/)
  })

  test('sem WhatsApp na identidade da marca, o cupom não tem a linha', async ({ page }) => {
    const marca = { nome: 'Sabor da Vila', lema: 'Comida de casa', whatsapp1: null, whatsapp2: null, instagram: 'sabor', cor: 'LARANJA', logo: null }
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos', marca })
    await montarEEnviar(page)
    const c = cupom(page).locator('article.cupom:not(.comanda)')
    await expect(c.locator('.cupom-marca')).toHaveText('Sabor da Vila')
    await expect(c.locator('.cupom-contatos')).toHaveCount(0)
    await expect(c.locator('.cupom-rodape')).toHaveText('Comida de casa')
  })

  test('Reimprimir reabre o pedido e as impressões usam o modo certo', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos', impressao: true })
    await montarEEnviar(page)
    await cupom(page).getByRole('button', { name: 'Imprimir', exact: true }).click()
    await cupom(page).getByRole('button', { name: 'Imprimir cupom e comanda' }).click()
    await fecharCupom(page)
    await pedidoNaLista(page, 1).getByRole('button', { name: 'Reimprimir' }).click()
    await expect(cupom(page)).toBeVisible()
    expect(await page.evaluate(() => window.__impressoes)).toEqual(['pedido', 'ambos'])
  })

  test('na impressão só o cupom do pedido aparece, sem a interface do sistema', async ({ page }) => {
    await pedidoComTudo(page)
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.cabecalho')).toBeHidden()
    await expect(cupom(page).getByRole('button', { name: 'Fechar', exact: true })).toBeHidden()
  })
})

test.describe('Telefone e WhatsApp', () => {
  test('telefone é opcional: o pedido sem telefone não tem link e orienta a copiar', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page)
    const w = cupom(page).getByRole('region', { name: 'WhatsApp' })
    await expect(w).toContainText('Este pedido não tem telefone. Copie a mensagem e cole na conversa.')
    await expect(w.getByRole('link', { name: 'Abrir no WhatsApp' })).toHaveCount(0)
    await expect(w.getByRole('button', { name: 'Copiar mensagem' })).toBeVisible()
    const salvo = await estado(page)
    expect(salvo.dia.pedidos[0].telefone).toBeUndefined()
  })

  test('telefone inválido é recusado, e com 10 ou 11 números é aceito', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await adicionar(page, 'Suco natural')
    const f = formPedido(page)
    await f.getByLabel('Nome do cliente').fill('Ana')
    await f.getByRole('radio', { name: 'iFood', exact: true }).click()
    await f.getByRole('radio', { name: 'PIX', exact: true }).click()
    await f.getByLabel(/Telefone com DDD/).fill('12345')
    await f.getByRole('button', { name: 'Registrar pedido' }).click()
    await expect(f).toContainText('Informe o telefone com DDD, 10 ou 11 números.')
    await f.getByLabel(/Telefone com DDD/).fill('(91) 3333-4444')
    await f.getByRole('button', { name: 'Registrar pedido' }).click()
    await expect(cupom(page).getByRole('region', { name: 'WhatsApp' })).toContainText('Cliente: (91) 3333-4444')
    const salvo = await estado(page)
    expect(salvo.dia.pedidos[0].telefone).toBe('9133334444')
  })

  test('o telefone é guardado só com dígitos e o link usa o código 55 do Brasil', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana', telefone: '(91) 98888-7777' })
    const w = cupom(page).getByRole('region', { name: 'WhatsApp' })
    await expect(w).toContainText('Cliente: (91) 98888-7777')
    const link = w.getByRole('link', { name: 'Abrir no WhatsApp' })
    const href = await link.getAttribute('href')
    expect(href.startsWith('https://wa.me/5591988887777?text=')).toBe(true)
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', /noopener/)
    const salvo = await estado(page)
    expect(salvo.dia.pedidos[0].telefone).toBe('91988887777')
  })

  test('as três mensagens saem do pedido e o link acompanha a etapa escolhida', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana', telefone: '91988887777', itens: [['Marmita grande', 2]], obs: 'sem pimenta' })
    const w = cupom(page).getByRole('region', { name: 'WhatsApp' })
    const previa = w.locator('.whats-previa')
    await expect(previa).toContainText('Olá, Ana! Recebemos o seu pedido 1 no Bendito Fogão.')
    await expect(previa).toContainText('2 x Marmita grande')
    await expect(previa).toContainText('Observação: sem pimenta')
    await expect(previa).toContainText(`Total: ${brl(56)}`)
    await expect(previa).toContainText('Pagamento: PIX')

    await w.getByRole('radio', { name: 'Saiu para entrega' }).click()
    await expect(previa).toContainText('O seu pedido 1 do Bendito Fogão saiu para entrega. Bom apetite!')
    await expect(previa).not.toContainText('R$')
    let href = await w.getByRole('link', { name: 'Abrir no WhatsApp' }).getAttribute('href')
    expect(decodeURIComponent(href)).toContain('saiu para entrega')

    await w.getByRole('radio', { name: 'Pronto para retirada' }).click()
    await expect(previa).toContainText('está pronto para retirada no balcão.')
    href = await w.getByRole('link', { name: 'Abrir no WhatsApp' }).getAttribute('href')
    expect(href.startsWith('https://wa.me/5591988887777?text=')).toBe(true)
    expect(decodeURIComponent(href)).toContain('retirada')
  })

  test('as mensagens não alteram o pedido nem o caixa', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana', telefone: '91988887777' })
    const antes = await estado(page)
    const w = cupom(page).getByRole('region', { name: 'WhatsApp' })
    await w.getByRole('radio', { name: 'Saiu para entrega' }).click()
    await w.getByRole('button', { name: 'Copiar mensagem' }).click()
    await w.getByRole('button', { name: 'Copiar comanda em texto' }).click()
    expect(await estado(page)).toEqual(antes)
  })
})

test.describe('Comanda em texto', () => {
  test('copiar a comanda em texto traz número, hora, cliente, canal, itens e observação, sem preços', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, {
      cliente: 'Ana',
      itens: [['Marmita grande', 2], ['Suco natural', 1]],
      canal: 'iFood',
      pagamento: 'PIX',
      obs: 'sem pimenta',
    })
    await cupom(page).getByRole('button', { name: 'Copiar comanda em texto' }).click()
    await expect(cupom(page).getByRole('button', { name: 'Copiado' })).toBeVisible()
    const copiado = await page.evaluate(() => navigator.clipboard.readText())
    const linhas = copiado.split('\n')
    expect(linhas[0]).toBe('COZINHA, PEDIDO 1')
    expect(linhas[1]).toMatch(/^\d{2}\/\d{2}\/\d{4} às \d{2}:\d{2}, iFood$/)
    expect(copiado).toContain('Cliente: Ana')
    expect(copiado).toContain('2 x Marmita grande')
    expect(copiado).toContain('1 x Suco natural')
    expect(copiado).toContain('OBSERVAÇÃO: sem pimenta')
    expect(copiado).not.toMatch(/R\$|PIX/)
  })

  test('o aviso Copiado conta os 2 segundos a partir do último toque', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana' })
    await cupom(page).getByRole('button', { name: 'Copiar comanda em texto' }).click()
    await expect(cupom(page).getByRole('button', { name: 'Copiado' })).toBeVisible()
    await page.waitForTimeout(1500)
    await cupom(page).getByRole('button', { name: 'Copiado' }).click()
    // 2,5 segundos depois do primeiro toque e 1 segundo depois do segundo: o aviso continua.
    await page.waitForTimeout(1000)
    await expect(cupom(page).getByRole('button', { name: 'Copiado' })).toBeVisible()
    await expect(cupom(page).getByRole('button', { name: 'Copiar comanda em texto' })).toBeVisible({ timeout: 3000 })
  })

  test('sem área de transferência, copia pelo campo temporário dentro da janela e o foco volta ao botão', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
      window.__copias = []
      document.execCommand = (comando) => {
        const campo = document.activeElement
        window.__copias.push({
          comando,
          texto: campo && campo.value,
          dentroDaJanela: Boolean(campo && campo.closest('[role="dialog"]')),
          somenteLeitura: Boolean(campo && campo.readOnly),
        })
        return true
      }
    })
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana', canal: 'iFood' })
    await cupom(page).getByRole('button', { name: 'Copiar comanda em texto' }).click()
    const botao = cupom(page).getByRole('button', { name: 'Copiado' })
    await expect(botao).toBeVisible()
    await expect(botao).toBeFocused()
    const copias = await page.evaluate(() => window.__copias)
    expect(copias).toHaveLength(1)
    expect(copias[0].comando).toBe('copy')
    expect(copias[0].dentroDaJanela).toBe(true)
    expect(copias[0].somenteLeitura).toBe(true)
    expect(copias[0].texto.split('\n')[1]).toMatch(/^\d{2}\/\d{2}\/\d{4} às \d{2}:\d{2}, iFood$/)
    await expect(page.locator('textarea')).toHaveCount(0)
  })

  test('copiar a mensagem do cliente leva o texto da etapa', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana' })
    await cupom(page).getByRole('button', { name: 'Copiar mensagem' }).click()
    const copiado = await page.evaluate(() => navigator.clipboard.readText())
    expect(copiado).toContain('Recebemos o seu pedido 1')
    expect(copiado).toContain('Feito no dia, feito com amor!')
  })
})

test.describe('Itens vendidos e painel com pedidos', () => {
  test('soma por item a quantidade e o valor dos pedidos não cancelados', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Pedidos' })
    await expect(page.getByText('Ainda não há itens vendidos.')).toBeVisible()
    await montarEEnviar(page, { cliente: 'Ana', itens: [['Marmita grande', 2], ['Suco natural', 1]] })
    await fecharCupom(page)
    await montarEEnviar(page, { cliente: 'Bia', itens: [['Marmita grande', 1]] })
    await fecharCupom(page)
    const linhas = page.locator('.tabela-itens tbody tr')
    await expect(linhas.nth(0)).toContainText('Marmita grande')
    await expect(linhas.nth(0)).toContainText('3')
    await expect(linhas.nth(0)).toContainText(brl(84))
    await expect(linhas.nth(1)).toContainText('Suco natural')
    await expect(page.locator('.tabela-itens tfoot')).toContainText(brl(92))
  })

  test('venda lançada sem pedido não gera itens', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaDeHoje({ movs: [venda(30, 'PIX')] }) }), { aba: 'Pedidos' })
    await expect(page.getByText('Ainda não há itens vendidos.')).toBeVisible()
  })

  test('o painel soma pedidos e vendas avulsas juntos', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaDeHoje({ movs: [venda(30, 'Dinheiro'), saida(10, 'Compra de Insumos', 'Conta/PIX')] }) }), { aba: 'Pedidos' })
    await montarEEnviar(page, { cliente: 'Ana', itens: [['Marmita grande', 1]], pagamento: 'Pago Online no App', canal: 'App Próprio' })
    await fecharCupom(page)
    await irParaAba(page, 'Vendas do dia')
    await expect(valorKpi(page, 'Total de entradas')).toHaveText(brl(58))
    await expect(valorKpi(page, 'Resultado do dia')).toHaveText(brl(48))
    await expect(kpi(page, 'Recebimentos digitais').locator('li', { hasText: 'Pago Online no App' })).toContainText(brl(28))
  })
})
