import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import LicenseService from '#services/license_service'
import User from '#models/user'

async function userWithLicense() {
  const user = await User.create({
    email: 'ada@example.com',
    fullName: 'Ada Lovelace',
    githubId: '4242',
    githubUsername: 'ada',
  })
  const { license } = await new LicenseService().issueLicense({
    userId: user.id,
    email: user.email,
    customerId: 'cus_1',
    subscriptionId: 'sub_1',
  })
  return { user, license }
}

test.group('Dashboard', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('GET /dashboard without a session redirects to /login', async ({ client }) => {
    const response = await client.get('/dashboard').redirects(0)

    response.assertStatus(302)
    response.assertHeader('location', '/login')
  })

  test('a licensed user sees the masked key', async ({ client }) => {
    const { user, license } = await userWithLicense()

    const response = await client.get('/dashboard').loginAs(user)

    response.assertStatus(200)
    response.assertTextIncludes(license.maskedKey)
  })

  test('the full key is not in the initial HTML', async ({ assert, client }) => {
    const { user, license } = await userWithLicense()

    const response = await client.get('/dashboard').loginAs(user)

    assert.notInclude(response.text(), license.key)
  })

  test('a user with no license sees the pricing invitation', async ({ client }) => {
    const user = await User.create({ email: 'nolicense@example.com', githubUsername: 'nolicense' })

    const response = await client.get('/dashboard').loginAs(user)

    response.assertStatus(200)
    response.assertTextIncludes('/pricing')
  })

  test('POST /logout ends the session', async ({ client }) => {
    const { user } = await userWithLicense()

    const response = await client.post('/logout').loginAs(user).withCsrfToken().redirects(0)

    response.assertStatus(302)
    response.assertHeader('location', '/')
  })

  test('the revealed key is copyable from an input group', async ({ assert, client }) => {
    const user = await User.create({ email: 'copy@example.com', githubUsername: 'copy' })
    await new LicenseService().issueLicense({
      userId: user.id,
      email: user.email,
      subscriptionId: 'sub_copy',
      customerId: 'cus_copy',
    })

    const response = await client.get('/dashboard').loginAs(user)
    const body = response.text()

    assert.include(body, 'Your Pro key')
    assert.include(body, 'Authenticate the CLI')
    assert.notInclude(body, 'Revelar')
  })
})
