import { test, expect } from '@playwright/test'
import { CHAVE_BLOQUEIO, CHAVE_CONTAS, CHAVE_SESSAO, SENHA, USUARIO, semear } from './apoio.js'

async function irParaLogin(page) {
  await page.goto('/')
  await page.getByRole('banner').getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('heading', { name: 'Acesso ao caixa' })).toBeVisible()
}

async function tentar(page, usuario, senha) {
  await page.getByLabel('Usuário').fill(usuario)
  await page.getByLabel('Senha', { exact: true }).fill(senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
}

test.describe('Página inicial', () => {
  test('apresenta a marca, o lema, os canais e o contato', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Seu caixa de delivery')
    await expect(page.getByText('Feito no dia, feito com amor!').first()).toBeVisible()
    await expect(page.getByRole('img', { name: 'Bendito Fogão Marmitaria Delivery' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'O que você controla' })).toBeVisible()
    for (const canal of ['WhatsApp/Balcão', 'Telefone', 'iFood', 'App Próprio', 'Rappi/Outros']) {
      await expect(page.locator('.ini-canais li', { hasText: canal })).toBeVisible()
    }
    await expect(page.locator('.ini-rodape')).toContainText('WhatsApp 62 99400-7655')
  })

  test('sem login, o sistema não aparece', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('navigation', { name: 'Seções', exact: true })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Vendas do dia' })).toHaveCount(0)
  })

  test('os botões Entrar levam ao login e o login volta ao início', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Entrar no sistema' }).click()
    await expect(page.getByRole('heading', { name: 'Acesso ao caixa' })).toBeVisible()
    await page.getByRole('button', { name: 'Voltar para o início' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Seu caixa de delivery')
  })

  test('cabe na largura da tela, sem rolagem horizontal', async ({ page }) => {
    await page.goto('/')
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(sobra).toBeLessThanOrEqual(0)
  })
})

test.describe('Login do administrador', () => {
  test('exige usuário e senha', async ({ page }) => {
    await irParaLogin(page)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page.getByRole('alert')).toHaveText('Informe o usuário e a senha.')
  })

  test('credencial errada mostra erro e não entra', async ({ page }) => {
    await irParaLogin(page)
    await tentar(page, USUARIO, 'senha-errada-de-teste')
    await expect(page.getByRole('alert')).toHaveText('Usuário ou senha incorretos.')
    await expect(page.getByRole('navigation', { name: 'Seções', exact: true })).toHaveCount(0)
  })

  test('usuário errado também é recusado', async ({ page }) => {
    await irParaLogin(page)
    await tentar(page, 'outro', 'qualquer-coisa')
    await expect(page.getByRole('alert')).toHaveText('Usuário ou senha incorretos.')
  })

  test('o botão do olho mostra e oculta a senha', async ({ page }) => {
    await irParaLogin(page)
    const campo = page.getByLabel('Senha', { exact: true })
    await expect(campo).toHaveAttribute('type', 'password')
    await page.getByRole('button', { name: 'Mostrar senha' }).click()
    await expect(campo).toHaveAttribute('type', 'text')
    await page.getByRole('button', { name: 'Ocultar senha' }).click()
    await expect(campo).toHaveAttribute('type', 'password')
  })

  test('bloqueia após 5 tentativas erradas e libera após 30 segundos', async ({ page }) => {
    await page.clock.install()
    await irParaLogin(page)
    for (let i = 0; i < 5; i++) {
      await tentar(page, USUARIO, `errada-${i}`)
      await expect(page.getByRole('alert')).toBeVisible()
    }
    await expect(page.getByRole('alert')).toContainText('Muitas tentativas erradas')
    await expect(page.getByRole('alert')).toContainText('30 segundos')
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeDisabled()

    // o bloqueio fica guardado no armazenamento do navegador
    const guardado = await page.evaluate((c) => JSON.parse(localStorage.getItem(c)), CHAVE_BLOQUEIO)
    expect(guardado.ate).toBeGreaterThan(0)

    await page.clock.runFor(31_000)
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeEnabled()
    await tentar(page, USUARIO, 'errada-depois')
    await expect(page.getByRole('alert')).toHaveText('Usuário ou senha incorretos.')
  })

  test('a contagem do bloqueio usa o singular com 1 segundo', async ({ page }) => {
    await page.clock.install()
    await irParaLogin(page)
    for (let i = 0; i < 5; i++) {
      await tentar(page, USUARIO, `errada-${i}`)
      await expect(page.getByRole('alert')).toBeVisible()
    }
    await expect(page.getByRole('alert')).toHaveText(
      'Muitas tentativas erradas. O login está bloqueado por 30 segundos.'
    )
    await page.clock.runFor(29_200)
    await expect(page.getByRole('alert')).toHaveText(
      'Muitas tentativas erradas. O login está bloqueado por 1 segundo.'
    )
    await expect(page.getByRole('alert')).not.toContainText('1 segundos')
  })

  test('na quarta tentativa errada ainda não bloqueia', async ({ page }) => {
    await irParaLogin(page)
    for (let i = 0; i < 4; i++) await tentar(page, USUARIO, `errada-${i}`)
    await expect(page.getByRole('alert')).toHaveText('Usuário ou senha incorretos.')
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeEnabled()
  })

  test('credencial correta entra no sistema e Sair volta ao início', async ({ page }) => {
    await irParaLogin(page)
    await tentar(page, USUARIO, SENHA)
    await expect(page.getByRole('navigation', { name: 'Seções', exact: true })).toBeVisible()
    await expect(page.getByText('Vendas de hoje')).toBeVisible()
    await page.getByRole('button', { name: 'Sair' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Seu caixa de delivery')
    const sessao = await page.evaluate((c) => localStorage.getItem(c), CHAVE_SESSAO)
    expect(sessao).toBeNull()
  })

  test('a conta inicial é a de demonstração, guardada nas contas do navegador', async ({ page }) => {
    await irParaLogin(page)
    await tentar(page, USUARIO, SENHA)
    await expect(page.getByRole('navigation', { name: 'Seções', exact: true })).toBeVisible()
    const contas = await page.evaluate((c) => JSON.parse(localStorage.getItem(c)), CHAVE_CONTAS)
    expect(contas).toHaveLength(1)
    expect(contas[0]).toMatchObject({ id: 1, usuario: USUARIO, ativa: true })
    expect(contas[0].ultimoAcesso).toBeTruthy()
    const sessao = await page.evaluate((c) => JSON.parse(localStorage.getItem(c)), CHAVE_SESSAO)
    expect(sessao).toMatchObject({ contaId: 1, usuario: USUARIO })
  })

  test('o nome de usuário não diferencia maiúsculas de minúsculas', async ({ page }) => {
    await irParaLogin(page)
    await tentar(page, `  ${USUARIO.toUpperCase()} `, SENHA)
    await expect(page.getByRole('navigation', { name: 'Seções', exact: true })).toBeVisible()
  })

  test('sessão válida abre direto o sistema', async ({ page }) => {
    await semear(page, { dados: undefined, logado: true })
    await page.goto('/')
    await expect(page.getByRole('navigation', { name: 'Seções', exact: true })).toBeVisible()
  })

  test('sessão expirada volta ao início', async ({ page }) => {
    await page.addInitScript((c) => {
      localStorage.setItem(c, JSON.stringify({ usuario: 'admin', ate: Date.now() - 1000 }))
    }, CHAVE_SESSAO)
    await page.goto('/')
    await expect(page.getByRole('navigation', { name: 'Seções', exact: true })).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Seu caixa de delivery')
  })
})
