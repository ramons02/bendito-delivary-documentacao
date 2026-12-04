import { test, expect } from '@playwright/test'
import { abrirSistema, dadosBase, diaDeHoje, irParaAba, saida, venda } from './apoio.js'

// Artigo IV: sem emoji, sem travessão, sem código de história de usuário em nenhum texto da interface.

async function textosVisiveis(page) {
  return page.evaluate(() => {
    const partes = [document.body.textContent]
    document.querySelectorAll('[aria-label],[placeholder],[title],[alt]').forEach((e) => {
      for (const a of ['aria-label', 'placeholder', 'title', 'alt']) {
        const v = e.getAttribute(a)
        if (v) partes.push(v)
      }
    })
    partes.push(document.title)
    return partes.join('\n')
  })
}

function conferirRedacao(texto, tela) {
  const emoji = texto.match(/\p{Extended_Pictographic}/gu)
  expect(emoji, `emoji em ${tela}`).toBeNull()
  const travessao = texto.match(new RegExp("[\\u2012-\\u2015\\u2212]", "g"))
  expect(travessao, `travessão em ${tela}`).toBeNull()
  const hifenSolto = texto.match(/\s-\s/g)
  expect(hifenSolto, `hífen solto como separador em ${tela}`).toBeNull()
  const codigoHu = texto.match(/\bHU[\s-]?\d{1,3}\b/gi)
  expect(codigoHu, `código de HU em ${tela}`).toBeNull()
  const historia = texto.match(/hist[óo]ria de usu[áa]rio/gi)
  expect(historia, `menção a história de usuário em ${tela}`).toBeNull()
}

test.describe('Regras de redação do Artigo IV nas telas', () => {
  test('página inicial e login', async ({ page }) => {
    await page.goto('/')
    conferirRedacao(await textosVisiveis(page), 'página inicial')
    await page.getByRole('banner').getByRole('button', { name: 'Entrar' }).click()
    conferirRedacao(await textosVisiveis(page), 'login')
    await page.getByLabel('Usuário').fill('x')
    await page.getByLabel('Senha', { exact: true }).fill('y')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page.getByRole('alert')).toBeVisible()
    conferirRedacao(await textosVisiveis(page), 'login com erro')
  })

  test('abas do sistema, com dados e janelas abertas', async ({ page }) => {
    const dia = diaDeHoje({
      movs: [venda(40, 'Dinheiro', { recebido: 50, troco: 10, descricao: 'Teste' }), saida(10, 'Sangria'), saida(5, 'Compra de Insumos', 'Conta/PIX')],
    })
    const encerrado = {
      id: 'enc',
      inicio: new Date(2026, 2, 10, 10, 0).toISOString(),
      fechamento: new Date(2026, 2, 10, 22, 0).toISOString(),
      trocoInicial: 0,
      esperado: 40,
      contado: 40,
      diferenca: 0,
      movs: [venda(40, 'Dinheiro')],
      pedidos: [],
    }
    await abrirSistema(page, dadosBase({ dia, historico: [encerrado] }))
    conferirRedacao(await textosVisiveis(page), 'vendas do dia')

    await page.getByRole('radio', { name: 'Dinheiro', exact: true }).click()
    await page.locator('section.lancar form').getByRole('button', { name: 'Registrar venda' }).click()
    conferirRedacao(await textosVisiveis(page), 'vendas do dia com erros de validação')

    await page.getByRole('button', { name: 'Fechar o caixa do dia' }).click()
    conferirRedacao(await textosVisiveis(page), 'fechamento, contagem')
    await page.getByLabel('Dinheiro contado na gaveta').fill('10')
    await page.getByRole('button', { name: 'Conferir' }).click()
    conferirRedacao(await textosVisiveis(page), 'fechamento, resultado')
    await page.getByRole('button', { name: 'Cancelar' }).click()

    await irParaAba(page, 'Cardápio')
    conferirRedacao(await textosVisiveis(page), 'cardápio')

    await irParaAba(page, 'Pedidos')
    conferirRedacao(await textosVisiveis(page), 'pedidos vazio')
    await page.locator('.botao-item').first().click()
    const f = page.locator('form', { hasText: 'Pedido atual' })
    await f.getByLabel('Nome do cliente').fill('Ana')
    await f.getByLabel(/Telefone com DDD/).fill('91988887777')
    await f.getByRole('radio', { name: 'iFood', exact: true }).click()
    await f.getByRole('radio', { name: 'PIX', exact: true }).click()
    await f.getByRole('button', { name: 'Registrar pedido' }).click()
    conferirRedacao(await textosVisiveis(page), 'cupom do pedido')
    await page.getByRole('tab', { name: 'Comanda da cozinha' }).click()
    conferirRedacao(await textosVisiveis(page), 'comanda da cozinha')
    await page.getByRole('radio', { name: 'Pronto para retirada' }).click()
    conferirRedacao(await textosVisiveis(page), 'mensagem de WhatsApp')
    await page.getByRole('button', { name: 'Fechar', exact: true }).click()

    await irParaAba(page, 'Histórico')
    conferirRedacao(await textosVisiveis(page), 'histórico')
    await page.getByRole('button', { name: 'Ver detalhes' }).first().click()
    conferirRedacao(await textosVisiveis(page), 'consulta detalhada')
  })

  test('configuração, com erros, avisos e confirmações abertos', async ({ page }) => {
    await abrirSistema(page, dadosBase())
    await page.getByRole('navigation', { name: 'Seções', exact: true }).getByRole('button', { name: 'Configuração', exact: true }).click()
    conferirRedacao(await textosVisiveis(page), 'configuração')

    for (const nome of ['Trocar usuário', 'Trocar senha', 'Nova conta']) {
      await page.getByRole('form', { name: nome, exact: true }).getByRole('button').last().click()
    }
    const identidade = page.getByRole('region', { name: 'Identidade da marca', exact: true })
    await identidade.getByLabel('Nome da marca').fill('')
    await identidade.getByLabel('WhatsApp 1 (opcional)').fill('1')
    await identidade.getByRole('button', { name: 'Salvar identidade' }).click()
    await identidade.locator('input[type="file"]').setInputFiles({ name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('x') })
    await expect(identidade.getByText('Envie uma imagem PNG, JPEG ou WebP.')).toBeVisible()
    conferirRedacao(await textosVisiveis(page), 'configuração com erros')

    const nova = page.getByRole('form', { name: 'Nova conta', exact: true })
    await nova.getByLabel('Usuário', { exact: true }).fill('yure')
    await nova.getByLabel('Senha inicial').fill('senha-do-yure')
    await nova.getByLabel('Confirmar senha').fill('senha-do-yure')
    await nova.getByRole('button', { name: 'Criar conta' }).click()
    const contas = page.getByRole('region', { name: 'Contas', exact: true })
    await expect(contas.getByRole('status')).toHaveText('Conta criada.')
    conferirRedacao(await textosVisiveis(page), 'configuração com aviso')
    await contas.getByRole('button', { name: 'Desativar yure', exact: true }).click()
    await identidade.getByRole('button', { name: 'Restaurar padrão' }).click()
    conferirRedacao(await textosVisiveis(page), 'configuração com confirmações')
    await contas.getByRole('button', { name: 'Redefinir senha de yure', exact: true }).click()
    conferirRedacao(await textosVisiveis(page), 'configuração com redefinição de senha')
  })

  test('o título da página e o texto da sessão não citam história de usuário', async ({ page }) => {
    await page.goto('/')
    const titulo = await page.title()
    expect(titulo).not.toMatch(/HU[\s-]?\d/i)
    expect(titulo).toMatch(/Bendito/i)
  })
})
