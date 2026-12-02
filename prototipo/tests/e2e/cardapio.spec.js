import { test, expect } from '@playwright/test'
import { abrirSistema, brl, dadosBase, estado, irParaAba } from './apoio.js'

const formNovo = (page) => page.locator('form', { hasText: 'Novo item do cardápio' })
const item = (page, nome) => page.locator('li.item-cardapio', { has: page.locator('strong', { hasText: new RegExp(`^${nome}$`) }) })

test.describe('Cardápio de itens', () => {
  test('lista os itens ativos e inativos, com o preço', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Cardápio' })
    await expect(item(page, 'Marmita grande')).toContainText(brl(28))
    await expect(item(page, 'Prato antigo')).toContainText('Inativo')
    await expect(item(page, 'Marmita grande')).not.toContainText('Inativo')
  })

  test('os itens de exemplo e seus preços fictícios vêm na primeira abertura', async ({ page }) => {
    await abrirSistema(page, undefined, { aba: 'Cardápio' })
    await expect(page.locator('li.item-cardapio')).toHaveCount(8)
    await expect(item(page, 'Marmita média')).toContainText(brl(22))
  })

  test('cria um item novo', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Cardápio' })
    await formNovo(page).getByLabel('Nome do item').fill('Feijoada')
    await formNovo(page).getByLabel('Preço').fill('35,90')
    await formNovo(page).getByRole('button', { name: 'Adicionar ao cardápio' }).click()
    await expect(item(page, 'Feijoada')).toContainText(brl(35.9))
    await expect(formNovo(page).getByLabel('Nome do item')).toHaveValue('')
    const salvo = await estado(page)
    expect(salvo.cardapio.find((i) => i.nome === 'Feijoada')).toMatchObject({ preco: 35.9, ativo: true })
  })

  test('recusa nome vazio, preço zero e nome repetido', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Cardápio' })
    await formNovo(page).getByLabel('Preço').fill('0')
    await formNovo(page).getByRole('button', { name: 'Adicionar ao cardápio' }).click()
    await expect(formNovo(page)).toContainText('Informe o nome do item.')
    await expect(formNovo(page)).toContainText('Informe um preço maior que zero.')
    await formNovo(page).getByLabel('Nome do item').fill('  marmita GRANDE ')
    await formNovo(page).getByLabel('Preço').fill('10')
    await formNovo(page).getByRole('button', { name: 'Adicionar ao cardápio' }).click()
    await expect(formNovo(page)).toContainText('Já existe um item com esse nome.')
    await expect(page.locator('li.item-cardapio')).toHaveCount(4)
  })

  test('edita nome e preço, e dá para desistir', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Cardápio' })
    await item(page, 'Suco natural').getByRole('button', { name: 'Editar' }).click()
    await page.getByLabel('Nome', { exact: true }).fill('Suco de cupuaçu')
    await page.getByLabel('Preço').last().fill('9,50')
    await page.getByRole('button', { name: 'Cancelar' }).click()
    await expect(item(page, 'Suco natural')).toContainText(brl(8))

    await item(page, 'Suco natural').getByRole('button', { name: 'Editar' }).click()
    await page.getByLabel('Nome', { exact: true }).fill('Suco de cupuaçu')
    await page.getByLabel('Preço').last().fill('9,50')
    await page.getByRole('button', { name: 'Salvar' }).click()
    await expect(item(page, 'Suco de cupuaçu')).toContainText(brl(9.5))
    await expect(item(page, 'Suco natural')).toHaveCount(0)
  })

  test('a edição valida preço e nome repetido', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Cardápio' })
    await item(page, 'Suco natural').getByRole('button', { name: 'Editar' }).click()
    await page.getByLabel('Nome', { exact: true }).fill('Marmita grande')
    await page.getByLabel('Preço').last().fill('0')
    await page.getByRole('button', { name: 'Salvar' }).click()
    await expect(page.locator('.item-edicao')).toContainText('Já existe um item com esse nome.')
    await expect(page.locator('.item-edicao')).toContainText('Informe um preço maior que zero.')
  })

  test('inativar tira o item da montagem de pedidos e reativar devolve', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Cardápio' })
    await item(page, 'Refrigerante lata').getByRole('button', { name: 'Inativar' }).click()
    await expect(item(page, 'Refrigerante lata')).toContainText('Inativo')
    await expect(item(page, 'Refrigerante lata').getByRole('button', { name: 'Reativar' })).toBeVisible()
    await irParaAba(page, 'Pedidos')
    await expect(page.locator('.grade-itens')).not.toContainText('Refrigerante lata')
    await expect(page.locator('.grade-itens')).toContainText('Marmita grande')
    await irParaAba(page, 'Cardápio')
    await item(page, 'Refrigerante lata').getByRole('button', { name: 'Reativar' }).click()
    await irParaAba(page, 'Pedidos')
    await expect(page.locator('.grade-itens')).toContainText('Refrigerante lata')
  })

  test('item não é excluído: não existe botão de excluir', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Cardápio' })
    await expect(page.getByRole('button', { name: /exclu|remov|apag/i })).toHaveCount(0)
  })

  test('cardápio vazio mostra a orientação', async ({ page }) => {
    await abrirSistema(page, dadosBase({ cardapio: [] }), { aba: 'Cardápio' })
    await expect(page.getByText('O cardápio está vazio. Cadastre o primeiro item.')).toBeVisible()
    await irParaAba(page, 'Pedidos')
    await expect(page.getByText('Não há itens ativos. Cadastre itens na aba Cardápio.')).toBeVisible()
  })
})

test.describe('Cardápio para enviar', () => {
  const previa = (page) => page.locator('.whats-cardapio .whats-previa')

  test('o texto lista só os itens ativos, em ordem alfabética, com nome e preço', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Cardápio' })
    const texto = await previa(page).innerText()
    const linhas = texto.split('\n').filter(Boolean)
    expect(linhas[0]).toBe('Cardápio do Bendito Fogão')
    expect(linhas.slice(1, 4).map((l) => l.replace(/\s/g, ' '))).toEqual([
      `Marmita grande: ${brl(28)}`.replace(/\s/g, ' '),
      `Refrigerante lata: ${brl(6)}`.replace(/\s/g, ' '),
      `Suco natural: ${brl(8)}`.replace(/\s/g, ' '),
    ])
    expect(linhas.at(-1)).toBe('Feito no dia, feito com amor!')
    expect(texto).not.toContain('Prato antigo')
  })

  test('inativar um item o tira do texto', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Cardápio' })
    await item(page, 'Suco natural').getByRole('button', { name: 'Inativar' }).click()
    await expect(previa(page)).not.toContainText('Suco natural')
    await expect(previa(page)).toContainText('Marmita grande')
  })

  test('o link do WhatsApp do cardápio não tem telefone e leva o texto', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Cardápio' })
    const href = await page.getByRole('link', { name: 'Abrir no WhatsApp' }).getAttribute('href')
    expect(href.startsWith('https://wa.me/?text=')).toBe(true)
    expect(decodeURIComponent(href)).toContain('Marmita grande')
    expect(decodeURIComponent(href)).not.toContain('Prato antigo')
  })

  test('copiar o cardápio põe o texto na área de transferência', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Cardápio' })
    await page.getByRole('button', { name: 'Copiar cardápio' }).click()
    await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible()
    const copiado = await page.evaluate(() => navigator.clipboard.readText())
    expect(copiado.startsWith('Cardápio do Bendito Fogão')).toBe(true)
    expect(copiado).toContain('Marmita grande')
    expect(copiado).not.toContain('Prato antigo')
  })

  test('o preço no texto do cardápio leva espaço comum depois de R$', async ({ page }) => {
    await abrirSistema(page, dadosBase(), { aba: 'Cardápio' })
    await expect(previa(page)).toContainText('Marmita grande: R$ 28,00')
    await page.getByRole('button', { name: 'Copiar cardápio' }).click()
    await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible()
    const copiado = await page.evaluate(() => navigator.clipboard.readText())
    expect(copiado).toContain('Marmita grande: R$ 28,00')
    expect(copiado).not.toContain('\u00a0')
  })

  test('sem itens ativos o texto é só o título e o link não abre nada nem entra na tabulação', async ({ page }) => {
    await abrirSistema(page, dadosBase({ cardapio: [{ id: 'x', nome: 'Velho', preco: 5, ativo: false }] }), { aba: 'Cardápio' })
    await expect(previa(page)).toHaveText('Cardápio do Bendito Fogão')
    const link = page.getByRole('link', { name: 'Abrir no WhatsApp' })
    await expect(link).not.toHaveAttribute('href')
    await expect(link).toHaveAttribute('aria-disabled', 'true')
    await expect(link).toHaveClass(/desativado/)
    let abas = 0
    page.on('popup', () => { abas += 1 })
    const endereco = page.url()
    await link.dispatchEvent('click')
    await page.waitForTimeout(300)
    expect(abas).toBe(0)
    expect(page.url()).toBe(endereco)
    // Percorre a página pela tecla Tab até o botão de copiar: o link nunca recebe o foco.
    const focados = []
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press('Tab')
      const atual = await page.evaluate(() => document.activeElement?.textContent?.trim() || '')
      focados.push(atual)
      if (atual === 'Copiar cardápio') break
    }
    expect(focados).toContain('Copiar cardápio')
    expect(focados).not.toContain('Abrir no WhatsApp')
    await page.getByRole('button', { name: 'Copiar cardápio' }).click()
    const copiado = await page.evaluate(() => navigator.clipboard.readText())
    expect(copiado).toBe('Cardápio do Bendito Fogão')
  })

  test('sem itens ativos o link do WhatsApp fica desativado', async ({ page }) => {
    await abrirSistema(page, dadosBase({ cardapio: [{ id: 'x', nome: 'Velho', preco: 5, ativo: false }] }), { aba: 'Cardápio' })
    await expect(page.getByRole('link', { name: 'Abrir no WhatsApp' })).toHaveAttribute('aria-disabled', 'true')
  })
})
