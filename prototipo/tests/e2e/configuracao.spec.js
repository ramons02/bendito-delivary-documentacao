import { test, expect } from '@playwright/test'
import { CHAVE_CONTAS, CHAVE_MARCA, SENHA, USUARIO, abrirSistema, dadosBase, diaDeHoje, irParaAba } from './apoio.js'

// Tela Configuração do protótipo (spec 024): Minha conta, Contas e Identidade da marca.

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==',
  'base64'
)

const nav = (page) => page.getByRole('navigation', { name: 'Seções', exact: true })
const secao = (page, nome) => page.getByRole('region', { name: nome, exact: true })
const form = (page, nome) => page.getByRole('form', { name: nome, exact: true })
const linhaConta = (page, usuario) => secao(page, 'Contas').locator(`tbody tr[data-usuario="${usuario}"]`)

async function abrirConfiguracao(page, dados = dadosBase(), opcoes = {}) {
  await abrirSistema(page, dados, opcoes)
  await nav(page).getByRole('button', { name: 'Configuração', exact: true }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Configuração' })).toBeVisible()
}

async function sair(page) {
  await nav(page).getByRole('button', { name: 'Sair', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Seu caixa de delivery')
}

async function entrar(page, usuario, senha) {
  await page.getByRole('banner').getByRole('button', { name: 'Entrar' }).click()
  await page.getByLabel('Usuário').fill(usuario)
  await page.getByLabel('Senha', { exact: true }).fill(senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
}

async function criarConta(page, usuario, senha) {
  const f = form(page, 'Nova conta')
  await f.getByLabel('Usuário', { exact: true }).fill(usuario)
  await f.getByLabel('Senha inicial').fill(senha)
  await f.getByLabel('Confirmar senha').fill(senha)
  await f.getByRole('button', { name: 'Criar conta' }).click()
  await expect(secao(page, 'Contas').getByRole('status')).toHaveText('Conta criada.')
}

function pedidoDeTeste() {
  return {
    id: 'p1',
    numero: 1,
    criadoEm: new Date().toISOString(),
    cliente: 'Ana',
    itens: [{ itemId: 'it-grande', nome: 'Marmita grande', preco: 28, qtd: 1 }],
    observacao: '',
    canal: 'Telefone',
    pagamento: 'PIX',
    total: 28,
    vendaId: 'v1',
    cancelado: false,
  }
}

test.describe('Configuração do sistema', () => {
  test('abre pelo topo, com as três seções, e uma aba volta ao conteúdo dela', async ({ page }) => {
    await abrirConfiguracao(page)
    const botao = nav(page).getByRole('button', { name: 'Configuração', exact: true })
    await expect(botao).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('heading', { level: 2, name: 'Configuração' })).toBeFocused()
    await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Minha conta', 'Contas', 'Identidade da marca'])
    await expect(secao(page, 'Minha conta')).toContainText(`Usuário atual: ${USUARIO}`)
    await irParaAba(page, 'Vendas do dia')
    await expect(page.getByRole('heading', { level: 2, name: 'Configuração' })).toHaveCount(0)
    await expect(botao).not.toHaveAttribute('aria-current', 'page')
  })

  test('cabe na largura da tela, sem rolagem horizontal', async ({ page }) => {
    await abrirConfiguracao(page)
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(sobra).toBeLessThanOrEqual(0)
  })

  test('trocar a senha pede a senha atual certa, e a próxima entrada usa a senha nova', async ({ page }) => {
    await abrirConfiguracao(page)
    const f = form(page, 'Trocar senha')
    await f.getByLabel('Senha atual').fill('senha-errada')
    await f.getByLabel('Senha nova', { exact: true }).fill('senha-nova-123')
    await f.getByLabel('Confirmar senha nova').fill('senha-nova-123')
    await f.getByRole('button', { name: 'Salvar senha' }).click()
    await expect(f.getByText('Senha atual incorreta.')).toBeVisible()
    await expect(f.getByLabel('Senha atual')).toHaveAttribute('aria-invalid', 'true')
    await expect(f.getByLabel('Senha atual')).toBeFocused()

    await f.getByLabel('Senha atual').fill(SENHA)
    await f.getByRole('button', { name: 'Salvar senha' }).click()
    const aviso = secao(page, 'Minha conta').getByRole('status')
    await expect(aviso).toHaveText('Senha alterada. As outras sessões desta conta foram encerradas.')
    await expect(aviso).toBeFocused()
    await expect(f.getByLabel('Senha nova', { exact: true })).toHaveValue('')

    await sair(page)
    await entrar(page, USUARIO, SENHA)
    await expect(page.getByRole('alert')).toHaveText('Usuário ou senha incorretos.')
    await page.getByLabel('Senha', { exact: true }).fill('senha-nova-123')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(nav(page)).toBeVisible()
  })

  test('as regras da senha nova aparecem abaixo dos campos', async ({ page }) => {
    await abrirConfiguracao(page)
    const f = form(page, 'Trocar senha')
    await f.getByRole('button', { name: 'Salvar senha' }).click()
    await expect(f.getByText('Informe a senha atual.')).toBeVisible()
    await expect(f.getByText('Informe a senha.')).toBeVisible()
    await f.getByLabel('Senha atual').fill(SENHA)
    await f.getByLabel('Senha nova', { exact: true }).fill('curta')
    await f.getByLabel('Confirmar senha nova').fill('outra')
    await f.getByRole('button', { name: 'Salvar senha' }).click()
    await expect(f.getByText('A senha precisa ter ao menos 8 caracteres.')).toBeVisible()
    await expect(f.getByText('A confirmação precisa ser igual à senha.')).toBeVisible()
    await f.getByLabel('Senha nova', { exact: true }).fill(SENHA)
    await f.getByLabel('Confirmar senha nova').fill(SENHA)
    await f.getByRole('button', { name: 'Salvar senha' }).click()
    await expect(f.getByText('A senha nova precisa ser diferente da atual.')).toBeVisible()
  })

  test('a senha atual errada conta para o bloqueio do login', async ({ page }) => {
    await abrirConfiguracao(page)
    const f = form(page, 'Trocar usuário')
    await f.getByLabel('Usuário novo').fill('outro')
    for (let i = 0; i < 4; i++) {
      await f.getByLabel('Senha atual').fill(`errada-${i}`)
      await f.getByRole('button', { name: 'Salvar usuário' }).click()
      await expect(f.getByText('Senha atual incorreta.')).toBeVisible()
    }
    await f.getByLabel('Senha atual').fill('errada-5')
    await f.getByRole('button', { name: 'Salvar usuário' }).click()
    await expect(f.getByRole('alert')).toHaveText('Muitas tentativas erradas. O login está bloqueado por 30 segundos.')
    await expect(f.getByRole('button', { name: 'Salvar usuário' })).toBeEnabled()
  })

  test('trocar o usuário recusa um usuário em uso e mostra o usuário novo', async ({ page }) => {
    await abrirConfiguracao(page)
    await criarConta(page, 'yure', 'senha-do-yure')
    const f = form(page, 'Trocar usuário')
    await f.getByLabel('Usuário novo').fill('  YURE ')
    await f.getByLabel('Senha atual').fill(SENHA)
    await f.getByRole('button', { name: 'Salvar usuário' }).click()
    await expect(f.getByText('Este usuário já está em uso.')).toBeVisible()
    await f.getByLabel('Usuário novo').fill(USUARIO)
    await f.getByRole('button', { name: 'Salvar usuário' }).click()
    await expect(f.getByText('Informe um usuário diferente do atual.')).toBeVisible()
    await f.getByLabel('Usuário novo').fill('Gerente')
    await f.getByRole('button', { name: 'Salvar usuário' }).click()
    await expect(secao(page, 'Minha conta').getByRole('status')).toHaveText(
      'Usuário alterado. As outras sessões desta conta foram encerradas.'
    )
    await expect(secao(page, 'Minha conta')).toContainText('Usuário atual: gerente')
    await expect(linhaConta(page, 'gerente')).toContainText('Você')

    await sair(page)
    await entrar(page, 'gerente', SENHA)
    await expect(nav(page)).toBeVisible()
  })

  test('criar uma conta e entrar com ela', async ({ page }) => {
    await abrirConfiguracao(page)
    await criarConta(page, 'yure', 'senha-do-yure')
    const linha = linhaConta(page, 'yure')
    await expect(linha).toContainText('Ativa')
    await expect(linha).toContainText('Nunca entrou')
    await expect(form(page, 'Nova conta').getByLabel('Usuário', { exact: true })).toHaveValue('')
    const salvas = await page.evaluate((c) => JSON.parse(localStorage.getItem(c)), CHAVE_CONTAS)
    expect(salvas.map((c) => c.usuario).sort()).toEqual([USUARIO, 'yure'].sort())

    await sair(page)
    await entrar(page, 'yure', 'senha-do-yure')
    await expect(nav(page)).toBeVisible()
    await nav(page).getByRole('button', { name: 'Configuração', exact: true }).click()
    await expect(linhaConta(page, 'yure')).toContainText('Você')
    await expect(linhaConta(page, 'yure')).toContainText(/\d{2}\/\d{2}\/\d{4} às \d{2}:\d{2}/)
  })

  test('a nova conta confere as regras e não aceita usuário repetido', async ({ page }) => {
    await abrirConfiguracao(page)
    const f = form(page, 'Nova conta')
    await f.getByRole('button', { name: 'Criar conta' }).click()
    await expect(f.getByText('Informe o usuário.')).toBeVisible()
    await expect(f.getByLabel('Usuário', { exact: true })).toBeFocused()
    await f.getByLabel('Usuário', { exact: true }).fill(USUARIO.toUpperCase())
    await f.getByLabel('Senha inicial').fill('senha-valida-1')
    await f.getByLabel('Confirmar senha').fill('senha-valida-1')
    await f.getByRole('button', { name: 'Criar conta' }).click()
    await expect(f.getByText('Este usuário já está em uso.')).toBeVisible()
  })

  test('desativar pede confirmação, e a conta desativada não entra até ser reativada', async ({ page }) => {
    await abrirConfiguracao(page)
    await criarConta(page, 'yure', 'senha-do-yure')
    const contas = secao(page, 'Contas')
    await contas.getByRole('button', { name: 'Desativar yure', exact: true }).click()
    await expect(contas).toContainText(
      'Desativar a conta yure? Ela sai do sistema na hora e não entra mais até ser reativada.'
    )
    await expect(contas.getByRole('button', { name: 'Cancelar', exact: true })).toBeFocused()
    await contas.getByRole('button', { name: 'Cancelar', exact: true }).click()
    await expect(contas.getByRole('button', { name: 'Desativar yure', exact: true })).toBeFocused()

    await contas.getByRole('button', { name: 'Desativar yure', exact: true }).click()
    await contas.getByRole('button', { name: 'Desativar', exact: true }).click()
    await expect(contas.getByRole('status')).toHaveText('Conta desativada.')
    await expect(linhaConta(page, 'yure')).toContainText('Desativada')

    await sair(page)
    await entrar(page, 'yure', 'senha-do-yure')
    await expect(page.getByRole('alert')).toHaveText('Usuário ou senha incorretos.')
    await page.getByLabel('Usuário').fill(USUARIO)
    await page.getByLabel('Senha', { exact: true }).fill(SENHA)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await nav(page).getByRole('button', { name: 'Configuração', exact: true }).click()
    await secao(page, 'Contas').getByRole('button', { name: 'Reativar yure', exact: true }).click()
    await expect(secao(page, 'Contas').getByRole('status')).toHaveText('Conta reativada.')
    await sair(page)
    await entrar(page, 'yure', 'senha-do-yure')
    await expect(nav(page)).toBeVisible()
  })

  test('redefinir a senha de outra conta troca a senha dela', async ({ page }) => {
    await abrirConfiguracao(page)
    await criarConta(page, 'yure', 'senha-do-yure')
    await secao(page, 'Contas').getByRole('button', { name: 'Redefinir senha de yure', exact: true }).click()
    const f = form(page, 'Redefinir a senha de yure')
    await expect(f.getByLabel('Senha nova', { exact: true })).toBeFocused()
    await f.getByLabel('Senha nova', { exact: true }).fill('senha-redefinida')
    await f.getByLabel('Confirmar senha nova').fill('senha-redefinida')
    await f.getByRole('button', { name: 'Salvar senha' }).click()
    await expect(secao(page, 'Contas').getByRole('status')).toHaveText(
      'Senha redefinida. As sessões abertas dessa conta foram encerradas.'
    )
    await expect(form(page, 'Redefinir a senha de yure')).toHaveCount(0)
    await sair(page)
    await entrar(page, 'yure', 'senha-redefinida')
    await expect(nav(page)).toBeVisible()
  })

  test('a própria conta tem a marca Você e nenhuma ação', async ({ page }) => {
    await abrirConfiguracao(page)
    await criarConta(page, 'yure', 'senha-do-yure')
    const propria = linhaConta(page, USUARIO)
    await expect(propria).toContainText('Você')
    await expect(propria.getByRole('button')).toHaveCount(0)
    await expect(linhaConta(page, 'yure').getByRole('button')).toHaveCount(2)
    await expect(linhaConta(page, 'yure')).not.toContainText('Você')
  })

  test('trocar a identidade vale na página inicial, no login, no topo e no cupom', async ({ page }) => {
    await abrirConfiguracao(page, dadosBase({ dia: diaDeHoje({ pedidos: [pedidoDeTeste()] }) }))
    const s = secao(page, 'Identidade da marca')
    await expect(s.getByRole('img', { name: 'Logo atual' })).toHaveAttribute('src', '/logo.jpeg')
    await s.locator('input[type="file"]').setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: PNG_1X1 })
    await expect(s.getByRole('img', { name: 'Prévia da nova logo' })).toHaveAttribute('src', /^data:image\/png;base64,/)
    await s.getByLabel('Nome da marca').fill('Sabor da Vila')
    await s.getByLabel('Lema').fill('Comida de casa, todo dia')
    await s.getByLabel('WhatsApp 1 (opcional)').fill('(91) 98888-7777')
    await s.getByLabel('WhatsApp 2 (opcional)').fill('')
    await s.getByLabel('Instagram (opcional)').fill('@SaborDaVila')
    await s.getByRole('group', { name: 'Cor principal' }).getByRole('radio', { name: 'Verde erva' }).check()
    await s.getByRole('button', { name: 'Salvar identidade' }).click()
    await expect(s.getByRole('status')).toHaveText('Identidade salva.')
    await expect(s.getByRole('img', { name: 'Logo atual' })).toHaveAttribute('src', /^data:image\/png;base64,/)
    await expect(s.getByLabel('Instagram (opcional)')).toHaveValue('sabordavila')

    // topo, cor de ação e título da aba
    const topo = page.locator('.cabecalho')
    await expect(topo.locator('.marca-nome')).toHaveText('Sabor da Vila')
    await expect(topo.getByRole('img', { name: 'Sabor da Vila Marmitaria Delivery' })).toHaveAttribute('src', /^data:image\/png/)
    const cor = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--laranja').trim())
    expect(cor).toBe('#5cc066')
    await expect(page).toHaveTitle('Sabor da Vila Caixa')
    const salva = await page.evaluate((c) => JSON.parse(localStorage.getItem(c)), CHAVE_MARCA)
    expect(salva).toMatchObject({ nome: 'Sabor da Vila', whatsapp1: '91988887777', whatsapp2: null, instagram: 'sabordavila', cor: 'ERVA' })

    // cupom: nome, uma linha por WhatsApp acima do lema; comanda sem marca
    await irParaAba(page, 'Pedidos')
    await page.locator('.lista-pedidos li', { hasText: 'Pedido 1' }).getByRole('button', { name: 'Reimprimir' }).click()
    const c = page.getByRole('dialog', { name: 'Pedido 1' }).locator('article.cupom:not(.comanda)')
    await expect(c.locator('.cupom-marca')).toHaveText('Sabor da Vila')
    await expect(c.locator('.cupom-contatos li')).toHaveText(['WhatsApp 91 98888-7777'])
    await expect(c.locator('.cupom-rodape')).toHaveText('Comida de casa, todo dia')
    const comanda = await page.locator('article.comanda').textContent()
    expect(comanda).not.toContain('Sabor da Vila')
    await expect(page.getByRole('dialog', { name: 'Pedido 1' }).locator('.whats-previa')).toContainText(
      'Recebemos o seu pedido 1 no Sabor da Vila.'
    )
    await page.getByRole('dialog', { name: 'Pedido 1' }).getByRole('button', { name: 'Fechar', exact: true }).click()

    // página inicial e login, sem sessão
    await sair(page)
    await expect(page.locator('.ini-topo')).toContainText('Sabor da Vila')
    await expect(page.getByText('Acesse o caixa do Sabor da Vila')).toBeVisible()
    await expect(page.getByRole('img', { name: 'Sabor da Vila Marmitaria Delivery' })).toBeVisible()
    await expect(page.locator('.ini-rodape')).toContainText('Comida de casa, todo dia')
    await expect(page.locator('.ini-contatos span')).toHaveText(['WhatsApp 91 98888-7777', '@sabordavila'])
    await page.getByRole('banner').getByRole('button', { name: 'Entrar' }).click()
    await expect(page.locator('.login-lema')).toHaveText('Comida de casa, todo dia')
    await expect(page.getByText('Acesso exclusivo do administrador do Sabor da Vila.')).toBeVisible()
    await expect(page.getByRole('img', { name: 'Sabor da Vila Marmitaria Delivery' })).toBeVisible()
  })

  test('as regras da identidade aparecem abaixo dos campos', async ({ page }) => {
    await abrirConfiguracao(page)
    const s = secao(page, 'Identidade da marca')
    await s.getByLabel('Nome da marca').fill('  ')
    await s.getByLabel('Lema').fill('x'.repeat(81))
    await s.getByLabel('WhatsApp 1 (opcional)').fill('12345')
    await s.getByLabel('Instagram (opcional)').fill('com espaço')
    await s.getByRole('button', { name: 'Salvar identidade' }).click()
    await expect(s.getByText('Informe o nome da marca.')).toBeVisible()
    await expect(s.getByText('O lema pode ter no máximo 80 caracteres.')).toBeVisible()
    await expect(s.getByText('Informe o WhatsApp com DDD, 10 ou 11 números.')).toBeVisible()
    await expect(s.getByText('Use só letras, números, ponto e sublinhado, até 30 caracteres.')).toBeVisible()
    await expect(s.getByLabel('Nome da marca')).toBeFocused()
    await expect(page.locator('.cabecalho .marca-nome')).toHaveText('Bendito Fogão')
  })

  test('imagem fora do tipo ou acima de 1 MB é recusada e a logo atual continua', async ({ page }) => {
    await abrirConfiguracao(page)
    const s = secao(page, 'Identidade da marca')
    const arquivo = s.locator('input[type="file"]')
    await arquivo.setInputFiles({ name: 'falsa.png', mimeType: 'image/png', buffer: Buffer.from('não é imagem') })
    await expect(s.getByText('Envie uma imagem PNG, JPEG ou WebP.')).toBeVisible()
    await expect(s.getByRole('img', { name: 'Logo atual' })).toBeVisible()
    const grande = Buffer.concat([PNG_1X1, Buffer.alloc(1024 * 1024 + 1 - PNG_1X1.length)])
    await arquivo.setInputFiles({ name: 'grande.png', mimeType: 'image/png', buffer: grande })
    await expect(s.getByText('A imagem pode ter no máximo 1 MB.')).toBeVisible()
    await expect(s.getByRole('img', { name: 'Prévia da nova logo' })).toHaveCount(0)
  })

  test('restaurar o padrão pede confirmação e volta a identidade original', async ({ page }) => {
    await abrirConfiguracao(page, dadosBase(), {
      marca: { nome: 'Sabor da Vila', lema: 'Comida de casa', whatsapp1: null, whatsapp2: null, instagram: null, cor: 'CEU', logo: null },
    })
    await expect(page.locator('.cabecalho .marca-nome')).toHaveText('Sabor da Vila')
    const s = secao(page, 'Identidade da marca')
    await expect(s.getByRole('radio', { name: 'Azul céu' })).toBeChecked()
    await s.getByRole('button', { name: 'Restaurar padrão' }).click()
    await expect(s).toContainText(
      'Restaurar a identidade padrão? A logo, o nome, o lema, os contatos e a cor voltam aos originais.'
    )
    await s.getByRole('button', { name: 'Restaurar', exact: true }).click()
    await expect(s.getByRole('status')).toHaveText('Identidade padrão restaurada.')
    await expect(s.getByLabel('Nome da marca')).toHaveValue('Bendito Fogão')
    await expect(s.getByLabel('Lema')).toHaveValue('Feito no dia, feito com amor!')
    await expect(s.getByLabel('WhatsApp 1 (opcional)')).toHaveValue('62994007655')
    await expect(s.getByLabel('WhatsApp 2 (opcional)')).toHaveValue('62993239352')
    await expect(s.getByLabel('Instagram (opcional)')).toHaveValue('benditofogaocaseiro2026')
    await expect(s.getByRole('radio', { name: 'Laranja chama' })).toBeChecked()
    await expect(page.locator('.cabecalho .marca-nome')).toHaveText('Bendito Fogão')
    const cor = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--laranja').trim())
    expect(cor).toBe('#f58a1f')
    expect(await page.evaluate((c) => localStorage.getItem(c), CHAVE_MARCA)).toBeNull()
  })

  test('o aviso de sucesso some ao editar um campo da mesma seção', async ({ page }) => {
    await abrirConfiguracao(page)
    await criarConta(page, 'yure', 'senha-do-yure')
    await form(page, 'Nova conta').getByLabel('Usuário', { exact: true }).fill('a')
    await expect(secao(page, 'Contas').getByRole('status')).toHaveCount(0)
  })
})
