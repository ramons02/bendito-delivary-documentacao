import { test, expect } from '@playwright/test'
import {
  abrirSistema,
  brl,
  dadosBase,
  dataBr,
  diaDeHoje,
  estado,
  irParaAba,
  lerDownload,
  saida,
  valorKpi,
  venda,
} from './apoio.js'

const modal = (page) => page.getByRole('dialog', { name: 'Fechar o caixa do dia' })

async function abrirFechamento(page) {
  await page.getByRole('button', { name: 'Fechar o caixa do dia' }).click()
  await expect(modal(page)).toBeVisible()
}

async function contar(page, contado, fundo) {
  await modal(page).getByLabel('Dinheiro contado na gaveta').fill(contado)
  if (fundo !== undefined) await modal(page).getByLabel(/Troco que já estava na gaveta/).fill(fundo)
  await modal(page).getByRole('button', { name: 'Conferir' }).click()
}

// Dia com 100 em dinheiro e 20 de saída da gaveta: esperado em gaveta de 80 sem troco inicial.
const diaParaFechar = () =>
  diaDeHoje({ movs: [venda(100, 'Dinheiro'), venda(50, 'PIX'), saida(20, 'Compra Emergencial', 'Dinheiro da gaveta')] })

test.describe('Fechamento do caixa', () => {
  test('a conferência é cega: o esperado só aparece depois da contagem', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaParaFechar() }))
    await abrirFechamento(page)
    await expect(modal(page)).toContainText('O valor esperado só aparece depois da sua contagem.')
    await expect(modal(page)).not.toContainText('Esperado em gaveta')
    await expect(modal(page)).not.toContainText(brl(80))
    await contar(page, '80')
    await expect(modal(page)).toContainText('Esperado em gaveta')
    await expect(modal(page)).toContainText('Contado em gaveta')
  })

  test('exige o valor contado e valida o troco inicial opcional', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaParaFechar() }))
    await abrirFechamento(page)
    await modal(page).getByRole('button', { name: 'Conferir' }).click()
    await expect(modal(page)).toContainText('Informe o valor contado na gaveta.')
    await modal(page).getByLabel('Dinheiro contado na gaveta').fill('80')
    await modal(page).getByLabel(/Troco que já estava na gaveta/).fill('abc')
    await modal(page).getByRole('button', { name: 'Conferir' }).click()
    await expect(modal(page)).toContainText('Informe um valor válido ou deixe em branco.')
  })

  test('valor contado igual ao esperado bate certinho', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaParaFechar() }))
    await abrirFechamento(page)
    await contar(page, '80')
    await expect(modal(page).locator('.resultado')).toHaveClass(/exato/)
    await expect(modal(page)).toContainText('Caixa batendo certinho')
    await expect(modal(page).locator('.lista-def div', { hasText: 'Esperado em gaveta' })).toContainText(brl(80))
    await expect(modal(page).locator('.lista-def div', { hasText: 'Contado em gaveta' })).toContainText(brl(80))
  })

  test('valor contado maior é sobra', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaParaFechar() }))
    await abrirFechamento(page)
    await contar(page, '90')
    await expect(modal(page).locator('.resultado')).toHaveClass(/sobra/)
    await expect(modal(page)).toContainText('Sobra de caixa')
    await expect(modal(page).locator('.resultado-valor')).toHaveText(brl(10))
  })

  test('valor contado menor é falta', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaParaFechar() }))
    await abrirFechamento(page)
    await contar(page, '72,50')
    await expect(modal(page).locator('.resultado')).toHaveClass(/falta/)
    await expect(modal(page)).toContainText('Falta de caixa')
    await expect(modal(page).locator('.resultado-valor')).toHaveText(brl(7.5))
  })

  test('o troco que já estava na gaveta soma ao esperado e não informado vale zero', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaParaFechar() }))
    await abrirFechamento(page)
    await contar(page, '130', '50')
    await expect(modal(page).locator('.lista-def div', { hasText: 'Esperado em gaveta' })).toContainText(brl(130))
    await expect(modal(page).locator('.resultado')).toHaveClass(/exato/)
    await modal(page).getByRole('button', { name: 'Recontar' }).click()
    await contar(page, '80', '')
    await expect(modal(page).locator('.lista-def div', { hasText: 'Esperado em gaveta' })).toContainText(brl(80))
  })

  test('cancelar o fechamento mantém o dia em andamento', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaParaFechar() }))
    await abrirFechamento(page)
    await contar(page, '80')
    await modal(page).getByRole('button', { name: 'Cancelar' }).click()
    await expect(modal(page)).toHaveCount(0)
    await expect(valorKpi(page, 'Total de entradas')).toHaveText(brl(150))
    expect((await estado(page)).historico).toHaveLength(0)
  })

  test('confirmar leva o dia ao histórico e começa um novo dia vazio', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaParaFechar() }))
    await abrirFechamento(page)
    await contar(page, '90')
    await expect(modal(page)).toContainText('Um novo dia começa vazio.')
    await modal(page).getByRole('button', { name: 'Confirmar fechamento' }).click()

    // novo dia vazio
    await expect(modal(page)).toHaveCount(0)
    await expect(page.getByText('Ainda não houve lançamentos neste dia.')).toBeVisible()
    for (const r of ['Dinheiro em gaveta', 'Recebimentos digitais', 'Total de entradas', 'Despesas', 'Sangrias', 'Resultado do dia']) {
      await expect(valorKpi(page, r)).toHaveText(brl(0))
    }
    await expect(page.getByRole('button', { name: 'Fechar o caixa do dia' })).toBeDisabled()
    await irParaAba(page, 'Pedidos')
    await expect(page.getByText('Ainda não houve pedidos hoje.')).toBeVisible()

    // dia encerrado no histórico
    await irParaAba(page, 'Histórico')
    const linhas = page.locator('table.tabela tbody tr')
    await expect(linhas).toHaveCount(1)
    await expect(linhas.first()).toContainText(dataBr())
    await expect(linhas.first()).toContainText(brl(150))
    await expect(linhas.first()).toContainText(`Sobra de ${brl(10)}`)
    const salvo = await estado(page)
    expect(salvo.historico[0]).toMatchObject({ esperado: 80, contado: 90, diferenca: 10 })
    expect(salvo.dia.movs).toHaveLength(0)
  })

  test('dia encerrado não oferece estorno', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaParaFechar() }))
    await abrirFechamento(page)
    await contar(page, '80')
    await modal(page).getByRole('button', { name: 'Confirmar fechamento' }).click()
    await irParaAba(page, 'Histórico')
    await page.getByRole('button', { name: 'Ver detalhes' }).click()
    const detalhe = page.getByRole('dialog', { name: 'Detalhe do caixa' })
    await expect(detalhe.getByRole('button', { name: 'Estornar' })).toHaveCount(0)
    await expect(detalhe.locator('ul.movs li')).toHaveCount(3)
  })
})

// Três dias encerrados em datas fixas, com resultados conhecidos.
function historicoFixo() {
  const dt = (d, h, m) => new Date(2026, 2, d, h, m).toISOString()
  const itemGrande = { itemId: 'it-grande', nome: 'Marmita grande', preco: 28, qtd: 2 }
  const itemSuco = { itemId: 'it-suco', nome: 'Suco natural', preco: 8, qtd: 1 }
  const diaA = {
    id: 'a',
    inicio: dt(10, 10, 0),
    fechamento: dt(10, 22, 0),
    trocoInicial: 100,
    // esperado: 100 + 64 - 20 - 30 = 114
    esperado: 114,
    contado: 114,
    diferenca: 0,
    movs: [
      venda(64, 'Dinheiro', { id: 'va1', descricao: 'Pedido 1, Ana', criadaEm: dt(10, 11, 0) }),
      venda(50, 'PIX', { criadaEm: dt(10, 12, 0) }),
      saida(20, 'Pagamento de Motoboy', 'Dinheiro da gaveta', { criadaEm: dt(10, 13, 0) }),
      saida(30, 'Sangria', 'Dinheiro da gaveta', { criadaEm: dt(10, 14, 0) }),
    ],
    pedidos: [
      {
        id: 'pa1',
        numero: 1,
        criadoEm: dt(10, 11, 0),
        cliente: 'Ana',
        itens: [itemGrande, itemSuco],
        observacao: '',
        canal: 'WhatsApp/Balcão',
        pagamento: 'Dinheiro',
        total: 64,
        vendaId: 'va1',
        cancelado: false,
      },
    ],
  }
  const diaB = {
    id: 'b',
    inicio: dt(11, 10, 0),
    fechamento: dt(11, 22, 0),
    trocoInicial: 0,
    esperado: 40,
    contado: 45,
    diferenca: 5,
    movs: [
      venda(40, 'Dinheiro', { criadaEm: dt(11, 11, 0) }),
      venda(99, 'Dinheiro', { criadaEm: dt(11, 12, 0), estornada: true, estornadaEm: dt(11, 12, 5) }),
    ],
    pedidos: [],
  }
  const diaC = {
    id: 'c',
    inicio: dt(12, 10, 0),
    fechamento: dt(12, 22, 0),
    trocoInicial: 0,
    esperado: 30,
    contado: 25,
    diferenca: -5,
    movs: [venda(30, 'Dinheiro', { criadaEm: dt(12, 11, 0) })],
    pedidos: [],
  }
  return [diaC, diaB, diaA]
}

test.describe('Histórico de dias encerrados', () => {
  test('lista os dias com resultado e diferença do caixa', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    const linhas = page.locator('table.tabela tbody tr')
    await expect(linhas).toHaveCount(3)
    // do mais recente para o mais antigo
    await expect(linhas.nth(0)).toContainText('12/03/2026')
    await expect(linhas.nth(1)).toContainText('11/03/2026')
    await expect(linhas.nth(2)).toContainText('10/03/2026')
    await expect(linhas.nth(0)).toContainText(`Falta de ${brl(5)}`)
    await expect(linhas.nth(1)).toContainText(`Sobra de ${brl(5)}`)
    await expect(linhas.nth(2)).toContainText('Exato')
  })

  test('a coluna Lançamentos traz a quantidade de lançamentos do dia, estornados inclusive', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    const cabecalho = page.locator('table.tabela thead th')
    await expect(cabecalho.nth(2)).toHaveText('Fechamento')
    await expect(cabecalho.nth(3)).toHaveText('Lançamentos')
    const celula = (linha) => page.locator('table.tabela tbody tr').nth(linha).locator('td').nth(3)
    await expect(celula(0)).toHaveText('1')
    // o dia 11 tem uma venda válida e uma estornada
    await expect(celula(1)).toHaveText('2')
    await expect(celula(2)).toHaveText('4')
  })

  test('totais de todo o histórico seguem as fórmulas do Artigo VIII', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    const resumo = page.locator('.resumo-periodo')
    await expect(resumo).toContainText('Totais de todo o histórico')
    const campo = (nome) => resumo.locator('.resumo-grade div', { has: page.locator('dt', { hasText: new RegExp(`^${nome}$`) }) }).locator('dd')
    await expect(campo('Dias')).toHaveText('3')
    // entradas: 64 + 50 + 40 + 30, sem a venda estornada
    await expect(campo('Entradas')).toHaveText(brl(184))
    await expect(campo('Despesas')).toHaveText(brl(20))
    await expect(campo('Sangrias')).toHaveText(brl(30))
    await expect(campo('Resultado')).toHaveText(brl(164))
  })

  test('filtra por período e limpa o filtro', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    await page.getByLabel('De', { exact: true }).fill('2026-03-11')
    await page.getByLabel('Até', { exact: true }).fill('2026-03-11')
    await expect(page.locator('table.tabela tbody tr')).toHaveCount(1)
    await expect(page.locator('.resumo-periodo')).toContainText('Totais do período escolhido')
    await page.getByRole('button', { name: 'Limpar filtro' }).click()
    await expect(page.locator('table.tabela tbody tr')).toHaveCount(3)
  })

  test('período sem dias mostra a mensagem e desabilita a exportação', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    await page.getByRole('button', { name: 'Últimos 7 dias' }).click()
    await expect(page.getByText('Não há dias encerrados no período escolhido.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Exportar CSV' })).toBeDisabled()
    await expect(page.getByRole('button', { name: 'Imprimir' })).toBeDisabled()
    await page.getByRole('button', { name: 'Tudo' }).click()
    await expect(page.locator('table.tabela tbody tr')).toHaveCount(3)
  })

  test('histórico vazio mostra a mensagem', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: [] }), { aba: 'Histórico' })
    await expect(page.getByText('O histórico ainda está vazio.')).toBeVisible()
  })

  test('os dados de exemplo trazem dias encerrados na primeira abertura', async ({ page }) => {
    await abrirSistema(page, undefined, { aba: 'Histórico' })
    await expect(page.locator('table.tabela tbody tr')).toHaveCount(3)
  })
})

test.describe('Consulta detalhada de um dia', () => {
  async function abrirDetalhe(page, linha) {
    await page.locator('table.tabela tbody tr').nth(linha).getByRole('button', { name: 'Ver detalhes' }).click()
    const detalhe = page.getByRole('dialog', { name: 'Detalhe do caixa' })
    await expect(detalhe).toBeVisible()
    return detalhe
  }

  test('mostra o resumo, os itens vendidos, os pedidos e as movimentações', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    const d = await abrirDetalhe(page, 2)
    await expect(d).toContainText('Vendas de 10/03/2026')
    const linha = (rotulo) => d.locator('.lista-def div', { has: page.locator('dt', { hasText: new RegExp(`^${rotulo}$`) }) }).locator('dd')
    await expect(linha('Troco que estava na gaveta')).toHaveText(brl(100))
    await expect(linha('Vendas em dinheiro')).toHaveText(brl(64))
    await expect(linha('Recebimentos digitais')).toHaveText(brl(50))
    await expect(linha('Total de entradas')).toHaveText(brl(114))
    await expect(linha('Despesas')).toHaveText(brl(20))
    await expect(linha('Sangrias')).toHaveText(brl(30))
    await expect(linha('Resultado do dia')).toHaveText(brl(94))
    await expect(linha('Esperado em gaveta')).toHaveText(brl(114))
    await expect(linha('Contado em gaveta')).toHaveText(brl(114))
    await expect(d.getByRole('heading', { name: 'Itens vendidos' })).toBeVisible()
    await expect(d.locator('table.tabela-itens tbody tr', { hasText: 'Marmita grande' })).toContainText(brl(56))
    await expect(d.locator('table.tabela-itens tfoot')).toContainText('3')
    await expect(d.locator('.lista-pedidos')).toContainText('Pedido 1')
    await expect(d.locator('.lista-pedidos')).toContainText('Ana')
    await expect(d.locator('ul.movs li')).toHaveCount(4)
  })

  test('dia sem pedidos não mostra itens vendidos, e a estornada permanece marcada', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    const d = await abrirDetalhe(page, 1)
    await expect(d.getByRole('heading', { name: 'Itens vendidos' })).toHaveCount(0)
    await expect(d.locator('ul.movs li.estornada')).toHaveCount(1)
    await expect(d.locator('ul.movs li.estornada')).toContainText('Estornada em 11/03/2026 às 12:05')
    await expect(d.getByText('Sobra de')).toBeVisible()
  })

  test('a linha do pedido usa o singular para um item e o plural para vários', async ({ page }) => {
    const historico = historicoFixo()
    historico[0].pedidos = [
      {
        id: 'pc1',
        numero: 1,
        criadoEm: historico[0].inicio,
        cliente: 'Bia',
        itens: [{ itemId: 'it-refri', nome: 'Refrigerante lata', preco: 6, qtd: 1 }],
        observacao: '',
        canal: 'WhatsApp/Balcão',
        pagamento: 'PIX',
        total: 6,
        cancelado: false,
      },
    ]
    await abrirSistema(page, dadosBase({ historico }), { aba: 'Histórico' })
    const umItem = await abrirDetalhe(page, 0)
    await expect(umItem.locator('.lista-pedidos')).toContainText(/· 1 item ·/)
    await expect(umItem.locator('.lista-pedidos')).not.toContainText('1 itens')
    await umItem.getByRole('button', { name: 'Voltar ao histórico' }).click()
    const tresItens = await abrirDetalhe(page, 2)
    await expect(tresItens.locator('.lista-pedidos')).toContainText(/· 3 itens ·/)
  })

  test('Voltar ao histórico fecha a janela', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    const d = await abrirDetalhe(page, 0)
    await d.getByRole('button', { name: 'Voltar ao histórico' }).click()
    await expect(d).toHaveCount(0)
  })
})

test.describe('Exportação e impressão', () => {
  test('exporta o histórico em CSV com o total do período', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Exportar CSV' }).click(),
    ])
    expect(download.suggestedFilename()).toBe('caixas-bendito-fogao.csv')
    const texto = await lerDownload(download)
    expect(texto.charCodeAt(0)).toBe(0xfeff)
    const linhas = texto.slice(1).split('\r\n')
    expect(linhas).toHaveLength(5)
    expect(linhas[0].startsWith('Data;Início;Fechamento;')).toBe(true)
    expect(linhas[0]).toContain('Resultado do dia')
    expect(linhas[1].startsWith('12/03/2026;')).toBe(true)
    expect(linhas[1]).toContain('Falta')
    expect(linhas[4].startsWith('Total do período (3 dias);')).toBe(true)
    expect(linhas[4]).toContain('184,00')
    expect(linhas[4]).toContain('164,00')
  })

  test('exporta a consulta detalhada com resumo, itens e estornos', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    await page.locator('table.tabela tbody tr').nth(2).getByRole('button', { name: 'Ver detalhes' }).click()
    const d = page.getByRole('dialog', { name: 'Detalhe do caixa' })
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      d.getByRole('button', { name: 'Exportar CSV' }).click(),
    ])
    expect(download.suggestedFilename()).toBe('caixa-10-03-2026.csv')
    const texto = await lerDownload(download)
    expect(texto).toContain('Resumo do dia')
    expect(texto).toContain('Itens vendidos')
    expect(texto).toContain('"Marmita grande";2;56,00')
    expect(texto).toContain('Resultado do dia;94,00')
    expect(texto).toContain('Estornada em')
  })

  test('o total do CSV de um único dia fica no singular', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    await page.getByLabel('De', { exact: true }).fill('2026-03-11')
    await page.getByLabel('Até', { exact: true }).fill('2026-03-11')
    await expect(page.locator('table.tabela tbody tr')).toHaveCount(1)
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Exportar CSV' }).click(),
    ])
    const linhas = (await lerDownload(download)).slice(1).split('\r\n')
    expect(linhas).toHaveLength(3)
    expect(linhas[2].startsWith('Total do período (1 dia);')).toBe(true)
  })

  test('o CSV protege contra fórmula o texto livre que começa com =, +, -, @, tabulação ou retorno', async ({ page }) => {
    const historico = historicoFixo()
    const dia = historico[2]
    const textos = ['=SOMA(A1:A9)', '+5', '-2', '@hoje', '\tcom tabulação', '\rcom retorno']
    dia.movs = [
      ...dia.movs,
      ...textos.map((descricao, i) => saida(1, 'Compra de Insumos', 'Dinheiro da gaveta', { criadaEm: dia.inicio, descricao, id: `f${i}`, estornada: true, estornadaEm: dia.inicio })),
    ]
    dia.pedidos[0].itens = [...dia.pedidos[0].itens, { itemId: 'it-x', nome: '=HIPERLINK("x")', preco: 1, qtd: 1 }]
    await abrirSistema(page, dadosBase({ historico }), { aba: 'Histórico' })
    await page.locator('table.tabela tbody tr').nth(2).getByRole('button', { name: 'Ver detalhes' }).click()
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('dialog', { name: 'Detalhe do caixa' }).getByRole('button', { name: 'Exportar CSV' }).click(),
    ])
    const texto = await lerDownload(download)
    for (const t of textos) expect(texto).toContain(`;"'${t}";`)
    expect(texto).toContain(`"'=HIPERLINK(""x"")";1;1,00`)
    // texto comum, valores e datas não ganham apóstrofo
    expect(texto).toContain(';"Pedido 1, Ana";')
    expect(texto).toContain('Resultado do dia;94,00')
    expect(texto).not.toMatch(/;'\d/)
  })

  test('o CSV do detalhe traz a data e a hora do estorno', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    await page.locator('table.tabela tbody tr').nth(1).getByRole('button', { name: 'Ver detalhes' }).click()
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('dialog', { name: 'Detalhe do caixa' }).getByRole('button', { name: 'Exportar CSV' }).click(),
    ])
    const texto = await lerDownload(download)
    expect(texto).toContain('Estornada;11/03/2026 às 12:05')
  })

  test('imprimir aciona a impressão no modo da lista e do detalhe', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico', impressao: true })
    await page.getByRole('button', { name: 'Imprimir' }).click()
    await page.locator('table.tabela tbody tr').first().getByRole('button', { name: 'Ver detalhes' }).click()
    await page.getByRole('dialog', { name: 'Detalhe do caixa' }).getByRole('button', { name: 'Imprimir' }).click()
    expect(await page.evaluate(() => window.__impressoes)).toEqual(['lista', 'detalhe'])
  })

  test('na impressão o cabeçalho e as abas somem', async ({ page }) => {
    await abrirSistema(page, dadosBase({ historico: historicoFixo() }), { aba: 'Histórico' })
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.cabecalho')).toBeHidden()
    await expect(page.locator('table.tabela')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Exportar CSV' })).toBeHidden()
  })
})
