import { test } from '@japa/runner'
import { docsContent, layoutsContent } from '../../resources/docs/catalog.js'

test.group('Documentation', () => {
  test('the index lists every documented page', async ({ client }) => {
    const response = await client.get('/docs')

    response.assertStatus(200)
    for (const entry of [...docsContent, ...layoutsContent]) {
      response.assertTextIncludes(entry.title)
    }
  })

  test('the rail is the registry sidebar, grouped', async ({ assert, client }) => {
    const response = await client.get('/docs')
    const body = response.text()

    assert.include(body, 'data-ui-sidebar')
    assert.include(body, 'data-ui-sidebar-backdrop')
    assert.include(body, 'aria-label="Documentation"')
    assert.include(body, 'Components')
    assert.include(body, 'Layouts')
  })

  test('the shell is composed from registry layout components', async ({ assert, client }) => {
    const response = await client.get('/docs')
    const body = response.text()

    assert.include(body, 'data-ui-header')
    assert.include(body, 'data-ui-main')
  })

  test('source code is highlighted', async ({ assert, client }) => {
    const response = await client.get('/docs/components/button')

    assert.include(response.text(), 'class="shiki')
  })

  test('the install field is an input with a copy affix', async ({ assert, client }) => {
    const response = await client.get('/docs/components/button')
    const body = response.text()

    assert.include(body, 'data-ui-input-group')
    assert.include(body, 'data-ui-input-copyable')
  })

  test('prev and next walk the group alphabetically', async ({ assert, client }) => {
    const first = await client.get('/docs/components/avatar')
    assert.notInclude(first.text(), 'Previous')
    assert.include(first.text(), 'Next')

    const last = await client.get('/docs/components/tooltip')
    assert.include(last.text(), 'Previous')
    assert.notInclude(last.text(), 'Next')
  })
})
