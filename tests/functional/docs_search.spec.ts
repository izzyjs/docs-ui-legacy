import { test } from '@japa/runner'

test.group('Docs search', () => {
  test('the search island is mounted in the docs sidebar', async ({ client }) => {
    const response = await client.get('/docs')

    response.assertStatus(200)
    response.assertTextIncludes('data-ui-docs-search')
  })

  test('the search field is bound to the term property', async ({ client }) => {
    const response = await client.get('/docs')

    response.assertTextIncludes('wire:model.live')
  })
})
