import { test } from '@japa/runner'

test.group('Error pages', () => {
  test('a missing route renders the styled 404', async ({ assert, client }) => {
    const response = await client.get('/no-such-route')

    response.assertStatus(404)
    assert.include(response.text(), 'Page not found')
    assert.include(response.text(), 'data-ui-main')
  })

  test('the framework boilerplate is gone', async ({ assert, client }) => {
    const response = await client.get('/no-such-route')

    assert.notInclude(response.text(), 'docs.adonisjs.com')
  })
})
