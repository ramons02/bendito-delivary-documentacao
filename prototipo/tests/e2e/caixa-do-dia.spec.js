import { test, expect } from '@playwright/test'
import {
  abrirSistema,
  brl,
  dadosBase,
  dataBr,
  diaDeHoje,
  kpi,
  lancarSaida,
  lancarVenda,
  saida,
  valorKpi,
  venda,
} from './apoio.js'

const lista = (page) => page.locator('ul.movs')
const form = (page) => page.locator('section.lancar form')

test.describe('Vendas do dia sem abertura de caixa', () => {
  test('o sistema abre direto no dia em andamento, sem pedir abertura de caixa', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await expect(page.getByText('Vendas de hoje')).toBeVisible()
    await expect(page.getByText(/Dia em andamento desde/)).toBeVisible()
    await expect(page.getByText(/abrir (o )?caixa/i)).toHaveCount(0)
    await expect(page.getByRole('button', { name: /abrir/i })).toHaveCount(0)
    await expect(page.getByText('Ainda não houve lançamentos neste dia.')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Movimentações do dia' })).toBeVisible()
  })

  test('dia vazio mostra tudo zerado e não deixa fechar', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    for (const r of ['Dinheiro em gaveta', 'Recebimentos digitais', 'Total de entradas', 'Despesas', 'Sangrias', 'Resultado do dia']) {
      await expect(valorKpi(page, r)).toHaveText(brl(0))
    }
    await expect(page.getByRole('button', { name: 'Fechar o caixa do dia' })).toBeDisabled()
    await expect(page.getByText('Não há lançamentos para fechar.')).toBeVisible()
    await expect(page.getByText('Nada recebido ainda')).toBeVisible()
  })

  test('dia iniciado em data anterior avisa para fechar o caixa', async ({ page }) => {
    const ontem = new Date(Date.now() - 36 * 3600 * 1000).toISOString()
    await abrirSistema(page, dadosBase({ dia: diaDeHoje({ inicio: ontem, movs: [venda(10, 'PIX')] }) }))
    await expect(page.getByRole('alert')).toContainText('ainda não foi fechado')
    await expect(page.getByRole('alert')).toContainText('Feche o caixa do dia')
  })

  test('os dados do dia sobrevivem ao recarregamento da página', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await lancarVenda(page, { valor: '10', canal: 'iFood', pagamento: 'PIX' })
    await expect(valorKpi(page, 'Total de entradas')).toHaveText(brl(10))
    await page.reload()
    await expect(valorKpi(page, 'Total de entradas')).toHaveText(brl(10))
  })
})

test.describe('Registrar venda', () => {
  test('registra uma venda válida, mostra o aviso e limpa o formulário', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await lancarVenda(page, { valor: '32,50', canal: 'iFood', pagamento: 'PIX', descricao: 'Duas marmitas' })
    await expect(page.getByRole('status')).toHaveText('Venda registrada.')
    const item = lista(page).locator('li').first()
    await expect(item).toContainText('Venda')
    await expect(item).toContainText('iFood · PIX')
    await expect(item).toContainText('Duas marmitas')
    await expect(item).toContainText(brl(32.5))
    await expect(form(page).getByLabel('Valor da venda')).toHaveValue('')
    await expect(form(page).getByRole('radio', { checked: true })).toHaveCount(0)
  })

  test('valor zero ou vazio é recusado', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await form(page).getByLabel('Valor da venda').fill('0')
    await form(page).getByRole('radio', { name: 'iFood', exact: true }).click()
    await form(page).getByRole('radio', { name: 'PIX', exact: true }).click()
    await form(page).getByRole('button', { name: 'Registrar venda' }).click()
    await expect(form(page)).toContainText('Informe um valor maior que zero.')
    await form(page).getByLabel('Valor da venda').fill('')
    await form(page).getByRole('button', { name: 'Registrar venda' }).click()
    await expect(form(page)).toContainText('Informe um valor maior que zero.')
    await expect(page.getByText('Ainda não houve lançamentos neste dia.')).toBeVisible()
  })

  test('canal e forma de pagamento ausentes são recusados', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await form(page).getByLabel('Valor da venda').fill('20')
    await form(page).getByRole('button', { name: 'Registrar venda' }).click()
    await expect(form(page)).toContainText('Escolha o canal de venda.')
    await expect(form(page)).toContainText('Escolha a forma de pagamento.')
    await expect(page.getByText('Ainda não houve lançamentos neste dia.')).toBeVisible()
  })

  test('aceita valor com milhar e vírgula', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await lancarVenda(page, { valor: '1.234,50', canal: 'Telefone', pagamento: 'Cartão de Crédito' })
    await expect(valorKpi(page, 'Total de entradas')).toHaveText(brl(1234.5))
  })

  test('venda em dinheiro grava recebido e troco', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await lancarVenda(page, { valor: '25', canal: 'WhatsApp/Balcão', pagamento: 'Dinheiro', recebido: '50' })
    await expect(lista(page).locator('li').first()).toContainText(`Recebido ${brl(50)}, troco ${brl(25)}`)
  })
})

test.describe('Calculadora de troco', () => {
  const troco = (page) => page.locator('.troco-resultado')

  test('mostra a calculadora só para pagamento em dinheiro', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await expect(page.getByLabel('Valor recebido do cliente')).toHaveCount(0)
    await form(page).getByRole('radio', { name: 'PIX', exact: true }).click()
    await expect(page.getByLabel('Valor recebido do cliente')).toHaveCount(0)
    await form(page).getByRole('radio', { name: 'Dinheiro', exact: true }).click()
    await expect(page.getByLabel('Valor recebido do cliente')).toBeVisible()
    await expect(troco(page)).toContainText('Informe o valor da venda e o valor recebido para ver o troco.')
  })

  test('valor recebido insuficiente mostra o que falta e impede o registro', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await form(page).getByLabel('Valor da venda').fill('25')
    await form(page).getByRole('radio', { name: 'iFood', exact: true }).click()
    await form(page).getByRole('radio', { name: 'Dinheiro', exact: true }).click()
    await form(page).getByLabel('Valor recebido do cliente').fill('20')
    await expect(troco(page)).toContainText(`Faltam ${brl(5)} para cobrir a venda.`)
    await form(page).getByRole('button', { name: 'Registrar venda' }).click()
    await expect(form(page)).toContainText('O valor recebido é menor que o valor da venda.')
    await expect(page.getByText('Ainda não houve lançamentos neste dia.')).toBeVisible()
  })

  test('valor exato não tem troco e o atalho Valor exato preenche o campo', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await form(page).getByLabel('Valor da venda').fill('27,90')
    await form(page).getByRole('radio', { name: 'Dinheiro', exact: true }).click()
    await form(page).getByRole('button', { name: 'Valor exato' }).click()
    await expect(form(page).getByLabel('Valor recebido do cliente')).toHaveValue('27,9')
    await expect(troco(page)).toContainText('Sem troco para devolver.')
  })

  test('atalhos de nota calculam o troco', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await form(page).getByLabel('Valor da venda').fill('18')
    await form(page).getByRole('radio', { name: 'Dinheiro', exact: true }).click()
    for (const [nota, esperado] of [[10, null], [20, 2], [50, 32], [100, 82], [200, 182]]) {
      await form(page).getByRole('button', { name: brl(nota), exact: true }).click()
      if (esperado === null) await expect(troco(page)).toContainText(`Faltam ${brl(8)}`)
      else {
        await expect(troco(page)).toContainText('Troco a devolver')
        await expect(troco(page).locator('strong')).toHaveText(brl(esperado))
      }
    }
  })

  test('trocar a forma de pagamento descarta o valor recebido', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await form(page).getByLabel('Valor da venda').fill('25')
    await form(page).getByRole('radio', { name: 'Dinheiro', exact: true }).click()
    await form(page).getByLabel('Valor recebido do cliente').fill('50')
    await form(page).getByRole('radio', { name: 'Cartão de Débito', exact: true }).click()
    await expect(page.getByLabel('Valor recebido do cliente')).toHaveCount(0)
    await form(page).getByRole('radio', { name: 'Dinheiro', exact: true }).click()
    await expect(form(page).getByLabel('Valor recebido do cliente')).toHaveValue('')
    await expect(troco(page)).toContainText('Informe o valor da venda e o valor recebido para ver o troco.')
  })

  test('dinheiro sem valor recebido pede quanto o cliente entregou e não registra', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await form(page).getByRole('radio', { name: 'Dinheiro', exact: true }).click()
    await form(page).getByRole('button', { name: 'Registrar venda' }).click()
    await expect(form(page)).toContainText('Informe quanto o cliente entregou, em reais.')
    await expect(page.getByText('Ainda não houve lançamentos neste dia.')).toBeVisible()
  })

  test('sem o valor da venda não há atalho de valor exato', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await form(page).getByRole('radio', { name: 'Dinheiro', exact: true }).click()
    await expect(form(page).getByRole('button', { name: 'Valor exato' })).toHaveCount(0)
  })
})

test.describe('Saída e sangria', () => {
  test('registra uma despesa com origem escolhida', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await lancarSaida(page, { valor: '60', categoria: 'Pagamento de Motoboy', origem: 'Conta/PIX', descricao: 'Diária' })
    await expect(page.getByRole('status')).toHaveText('Saída registrada.')
    const item = lista(page).locator('li').first()
    await expect(item).toContainText('Saída')
    await expect(item).toContainText('Pagamento de Motoboy · Conta/PIX')
    await expect(item).toContainText(`Saiu ${brl(60)}`)
    await expect(valorKpi(page, 'Despesas')).toHaveText(brl(60))
  })

  test('valor, categoria e origem são obrigatórios', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await page.getByRole('tab', { name: 'Nova saída' }).click()
    await form(page).getByLabel('Valor da saída').fill('0')
    await form(page).getByRole('button', { name: 'Registrar saída' }).click()
    await expect(form(page)).toContainText('Informe um valor maior que zero.')
    await expect(form(page)).toContainText('Escolha a categoria da saída.')
    await expect(form(page)).toContainText('Escolha de onde saiu o dinheiro.')
  })

  test('sangria sempre sai da gaveta, não é despesa e reduz o dinheiro em gaveta', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaDeHoje({ movs: [venda(200, 'Dinheiro')] }) }))
    await page.getByRole('tab', { name: 'Nova saída' }).click()
    await form(page).getByRole('radio', { name: 'Sangria', exact: true }).click()
    await expect(form(page).getByRole('radio', { name: 'Dinheiro da gaveta' })).toBeChecked()
    await expect(form(page).getByRole('radio', { name: 'Conta/PIX' })).toBeDisabled()
    await expect(form(page)).toContainText('Sangria sempre sai do dinheiro da gaveta.')
    await form(page).getByLabel('Valor da saída').fill('80')
    await form(page).getByRole('button', { name: 'Registrar saída' }).click()
    await expect(valorKpi(page, 'Sangrias')).toHaveText(brl(80))
    await expect(valorKpi(page, 'Despesas')).toHaveText(brl(0))
    await expect(valorKpi(page, 'Resultado do dia')).toHaveText(brl(200))
    await expect(valorKpi(page, 'Dinheiro em gaveta')).toHaveText(brl(120))
  })
})

test.describe('Painel do dia e fórmulas do Artigo VIII', () => {
  const dia = () =>
    diaDeHoje({
      movs: [
        venda(100, 'Dinheiro'),
        venda(50, 'PIX'),
        venda(30, 'Cartão de Crédito'),
        venda(20, 'Cartão de Débito'),
        venda(10, 'Voucher/VR'),
        venda(40, 'Pago Online no App'),
        venda(500, 'Dinheiro', { estornada: true, estornadaEm: new Date().toISOString() }),
        saida(30, 'Pagamento de Motoboy', 'Dinheiro da gaveta'),
        saida(20, 'Compra de Insumos', 'Conta/PIX'),
        saida(15, 'Sangria', 'Dinheiro da gaveta'),
        saida(99, 'Compra Emergencial', 'Dinheiro da gaveta', { estornada: true, estornadaEm: new Date().toISOString() }),
      ],
    })

  test('dinheiro em gaveta, digitais, entradas, despesas, sangrias e resultado', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: dia() }))
    // gaveta = vendas em dinheiro (100) menos saídas da gaveta (30 + 15)
    await expect(valorKpi(page, 'Dinheiro em gaveta')).toHaveText(brl(55))
    // digitais = PIX, crédito, débito, voucher e pago online
    await expect(valorKpi(page, 'Recebimentos digitais')).toHaveText(brl(150))
    // entradas = todas as vendas válidas
    await expect(valorKpi(page, 'Total de entradas')).toHaveText(brl(250))
    // despesas = saídas que não são sangria
    await expect(valorKpi(page, 'Despesas')).toHaveText(brl(50))
    await expect(valorKpi(page, 'Sangrias')).toHaveText(brl(15))
    // resultado = entradas menos despesas, sem a sangria
    await expect(valorKpi(page, 'Resultado do dia')).toHaveText(brl(200))
  })

  test('detalha os recebimentos digitais por forma de pagamento', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: dia() }))
    const digitais = kpi(page, 'Recebimentos digitais')
    for (const [forma, valor] of [
      ['PIX', 50],
      ['Cartão de Crédito', 30],
      ['Cartão de Débito', 20],
      ['Voucher/VR', 10],
      ['Pago Online no App', 40],
    ]) {
      await expect(digitais.locator('li', { hasText: forma })).toContainText(brl(valor))
    }
  })

  test('o troco que já estava na gaveta não entra no painel, só no fechamento', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaDeHoje({ trocoInicial: 150, movs: [venda(40, 'Dinheiro')] }) }))
    await expect(valorKpi(page, 'Dinheiro em gaveta')).toHaveText(brl(40))
  })

  test('a venda e a saída atualizam o painel sem recarregar a página', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaDeHoje() }))
    await expect(valorKpi(page, 'Dinheiro em gaveta')).toHaveText(brl(0))
    await lancarVenda(page, { valor: '80', canal: 'WhatsApp/Balcão', pagamento: 'Dinheiro', recebido: '100' })
    await expect(valorKpi(page, 'Dinheiro em gaveta')).toHaveText(brl(80))
    await expect(valorKpi(page, 'Total de entradas')).toHaveText(brl(80))
    await lancarSaida(page, { valor: '30', categoria: 'Sangria', origem: 'Dinheiro da gaveta' })
    await expect(valorKpi(page, 'Dinheiro em gaveta')).toHaveText(brl(50))
    await expect(valorKpi(page, 'Sangrias')).toHaveText(brl(30))
    await expect(valorKpi(page, 'Resultado do dia')).toHaveText(brl(80))
  })

  test('dinheiro em gaveta negativo é destacado, sem bloquear o lançamento', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaDeHoje({ movs: [venda(20, 'Dinheiro')] }) }))
    await lancarSaida(page, { valor: '70', categoria: 'Compra Emergencial', origem: 'Dinheiro da gaveta' })
    await expect(valorKpi(page, 'Dinheiro em gaveta')).toHaveText(brl(-50))
    await expect(kpi(page, 'Dinheiro em gaveta')).toContainText('o dinheiro em gaveta ficou negativo')
    await expect(kpi(page, 'Dinheiro em gaveta')).toHaveClass(/kpi-negativo/)
    await expect(lista(page).locator('li')).toHaveCount(2)
  })

  test('resultado negativo recebe o destaque de alerta', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaDeHoje({ movs: [venda(10, 'PIX'), saida(40, 'Compra de Insumos', 'Conta/PIX')] }) }))
    await expect(valorKpi(page, 'Resultado do dia')).toHaveText(brl(-30))
    await expect(kpi(page, 'Resultado do dia')).toHaveClass(/kpi-alerta/)
    await expect(kpi(page, 'Resultado do dia')).toContainText('Atenção: o resultado do dia está negativo.')
  })
})

test.describe('Estorno', () => {
  test('a listagem mostra a movimentação mais recente primeiro, com venda e saída distinguíveis', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await lancarVenda(page, { valor: '25', canal: 'Telefone', pagamento: 'PIX' })
    await lancarSaida(page, { valor: '12', categoria: 'Compra de Insumos', origem: 'Conta/PIX' })
    const linhas = lista(page).locator('li')
    await expect(linhas).toHaveCount(2)
    await expect(linhas.nth(0)).toContainText('Saída')
    await expect(linhas.nth(0)).toContainText('Compra de Insumos · Conta/PIX')
    await expect(linhas.nth(0)).toContainText(`Saiu ${brl(12)}`)
    await expect(linhas.nth(1)).toContainText('Venda')
    await expect(linhas.nth(1)).toContainText('Telefone · PIX')
    await expect(linhas.nth(1)).toContainText(brl(25))
    await expect(linhas.nth(1)).not.toContainText('Saiu')
  })

  test('estornar pede confirmação e dá para desistir', async ({ page }) => {
    await abrirSistema(page, dadosBase({ dia: diaDeHoje({ movs: [venda(40, 'PIX')] }) }))
    await page.getByRole('button', { name: 'Estornar', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Confirmar estorno' })).toBeVisible()
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Confirmar estorno' })).toHaveCount(0)
    await expect(valorKpi(page, 'Total de entradas')).toHaveText(brl(40))
  })

  test('movimentação estornada sai dos totais, continua visível e registra a data e a hora', async ({ page }) => {
    await abrirSistema(
      page,
      dadosBase({ dia: diaDeHoje({ movs: [venda(40, 'Dinheiro'), venda(60, 'PIX'), saida(10, 'Compra de Insumos', 'Dinheiro da gaveta')] }) })
    )
    await expect(valorKpi(page, 'Total de entradas')).toHaveText(brl(100))
    const alvo = lista(page).locator('li', { hasText: `${brl(60)}` })
    await alvo.getByRole('button', { name: 'Estornar', exact: true }).click()
    await alvo.getByRole('button', { name: 'Confirmar estorno' }).click()
    await expect(alvo).toContainText('Estornada')
    await expect(alvo).toContainText(new RegExp(`Estornada em ${dataBr().replace(/\//g, '\\/')} às \\d{2}:\\d{2}`))
    await expect(alvo).not.toContainText('Estornada às')
    await expect(alvo.getByRole('button', { name: 'Estornar', exact: true })).toHaveCount(0)
    await expect(valorKpi(page, 'Total de entradas')).toHaveText(brl(40))
    await expect(valorKpi(page, 'Recebimentos digitais')).toHaveText(brl(0))
    await expect(lista(page).locator('li')).toHaveCount(3)
  })

  test('estornar uma saída devolve o dinheiro à gaveta', async ({ page }) => {
    await abrirSistema(
      page,
      dadosBase({ dia: diaDeHoje({ movs: [venda(100, 'Dinheiro'), saida(30, 'Pagamento de Motoboy', 'Dinheiro da gaveta')] }) })
    )
    await expect(valorKpi(page, 'Dinheiro em gaveta')).toHaveText(brl(70))
    const alvo = lista(page).locator('li', { hasText: 'Saiu' })
    await alvo.getByRole('button', { name: 'Estornar', exact: true }).click()
    await alvo.getByRole('button', { name: 'Confirmar estorno' }).click()
    await expect(valorKpi(page, 'Dinheiro em gaveta')).toHaveText(brl(100))
    await expect(valorKpi(page, 'Despesas')).toHaveText(brl(0))
  })
})
