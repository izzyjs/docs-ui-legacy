import { test } from '@japa/runner'

test.group('Shell', () => {
  test('the page is in English', async ({ assert, client }) => {
    const response = await client.get('/')

    response.assertStatus(200)
    assert.include(response.text(), 'lang="en"')
  })

  test('the declared fonts are actually loaded', async ({ assert, client }) => {
    const response = await client.get('/')

    assert.include(response.text(), 'fonts.googleapis.com/css2')
    assert.include(response.text(), 'Geist+Mono')
    assert.notInclude(response.text(), 'Instrument Sans')
  })

  test('the theme is applied before first paint', async ({ assert, client }) => {
    const response = await client.get('/')

    assert.include(response.text(), "localStorage.getItem('theme')")
  })

  test('the skip link resolves', async ({ assert, client }) => {
    const response = await client.get('/')

    assert.include(response.text(), 'href="#content"')
    assert.include(response.text(), 'id="content"')
  })

  test('the shell is composed from registry layout components', async ({ assert, client }) => {
    const response = await client.get('/')

    assert.include(response.text(), 'data-ui-main')
    assert.include(response.text(), 'data-ui-footer')
  })

  test('the header is the registry header, with theme and nav', async ({ assert, client }) => {
    const response = await client.get('/')
    const body = response.text()

    assert.include(body, 'data-ui-header')
    assert.include(body, 'data-ui-navbar')
    assert.include(body, 'toggleTheme()')
    assert.include(body, 'Toggle theme')
  })

  test('the sidebar toggle is the registry toggle, and only on docs', async ({
    assert,
    client,
  }) => {
    const home = await client.get('/')
    assert.notInclude(home.text(), 'data-ui-sidebar-toggle')

    const docs = await client.get('/docs')
    assert.include(docs.text(), 'data-ui-sidebar-toggle')
  })

  test('an anonymous visitor is offered sign in and Pro', async ({ assert, client }) => {
    const response = await client.get('/')

    assert.include(response.text(), 'Sign in')
    assert.include(response.text(), 'Get Pro')
  })

  test('the footer links out without inventing claims', async ({ assert, client }) => {
    const response = await client.get('/')
    const body = response.text()

    assert.include(body, 'data-ui-footer')
    assert.include(body, 'https://github.com/izzyjs')
    assert.include(body, 'Product')
    assert.include(body, 'Resources')
  })

  test('no surface renders an uncompiled component tag', async ({ assert, client }) => {
    const routes = [
      '/',
      '/pricing',
      '/login',
      '/docs',
      '/docs/components/button',
      '/docs/layouts/sidebar',
    ]

    for (const route of routes) {
      const response = await client.get(route)
      assert.notMatch(response.text(), /<ui::[a-z.]+/, `${route} leaked a component tag`)
    }
  })

  test('no surface is still in Portuguese', async ({ assert, client }) => {
    const routes = ['/', '/pricing', '/login', '/docs', '/docs/components/button']

    for (const route of routes) {
      const body = await client.get(route).then((response) => response.text())
      for (const word of ['Componentes', 'Preços', 'Entrar', 'Anterior', 'Próximo']) {
        assert.notInclude(body, word, `${route} still says "${word}"`)
      }
    }
  })
})
