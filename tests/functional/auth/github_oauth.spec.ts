import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'

test.group('GitHub OAuth', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('GET /auth/github/redirect sends the visitor to github.com', async ({ assert, client }) => {
    const response = await client.get('/auth/github/redirect').redirects(0)

    response.assertStatus(302)
    assert.include(response.header('location'), 'github.com')
  })

  test('the redirect requests the read:user and user:email scopes', async ({ assert, client }) => {
    const response = await client.get('/auth/github/redirect').redirects(0)

    const location = decodeURIComponent(response.header('location') as string)
    assert.include(location, 'read:user')
    assert.include(location, 'user:email')
  })

  test('GET /auth/github/redirect with a session goes to the dashboard', async ({ client }) => {
    const user = await User.create({ email: 'ada@example.com' })

    const response = await client.get('/auth/github/redirect').loginAs(user).redirects(0)

    response.assertStatus(302)
    response.assertHeader('location', '/dashboard')
  })

  test('a denied authorization returns to /login with a flash message', async ({ client }) => {
    const response = await client
      .get('/auth/github/callback')
      .qs({ error: 'access_denied' })
      .redirects(0)

    response.assertStatus(302)
    response.assertHeader('location', '/login')
    response.assertFlashMessage('error', 'Autorização cancelada no GitHub.')
  })

  test('a callback with no code returns to /login', async ({ client }) => {
    const response = await client.get('/auth/github/callback').redirects(0)

    response.assertStatus(302)
    response.assertHeader('location', '/login')
  })

  test('a failed callback creates no user', async ({ assert, client }) => {
    await client.get('/auth/github/callback').qs({ error: 'access_denied' }).redirects(0)

    assert.lengthOf(await User.all(), 0)
  })
})
