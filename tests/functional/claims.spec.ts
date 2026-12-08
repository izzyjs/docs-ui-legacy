import { test } from '@japa/runner'
import { proRoadmap } from '../../resources/docs/catalog.js'

test.group('Product claims', () => {
  test('the home page names no Pro component', async ({ assert, client }) => {
    const response = await client.get('/')
    const body = response.text().toLowerCase()

    // Strip HTML tags and attributes to check user-facing claims
    const textOnly = body.replace(/<[^>]*>/g, ' ')
    assert.notInclude(textOnly, 'data table')
    for (const name of proRoadmap) {
      assert.notInclude(textOnly, name.toLowerCase())
    }
  })

  test('pricing prints no amount and names no Pro component', async ({ assert, client }) => {
    const response = await client.get('/pricing')
    const body = response.text()

    assert.notInclude(body, 'R$')
    assert.notMatch(body, /\$\s?\d/)
    for (const name of proRoadmap) {
      assert.notInclude(body.toLowerCase(), name.toLowerCase())
    }
  })

  test('an anonymous visitor is sent to sign in, not to checkout', async ({ assert, client }) => {
    const response = await client.get('/pricing')

    assert.include(response.text(), '/login')
    assert.notInclude(response.text(), 'pricing/checkout')
  })
})
