import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import LicenseService from '#services/license_service'
import User from '#models/user'

async function issueFor(email: string, username: string | null = 'ada') {
  const user = await User.create({
    email,
    fullName: 'Ada Lovelace',
    githubId: '4242',
    githubUsername: username,
  })
  const { license } = await new LicenseService().issueLicense({
    userId: user.id,
    email,
    customerId: 'cus_1',
    subscriptionId: 'sub_1',
  })
  return { user, license }
}

test.group('CLI credential verification', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('an active license verifies', async ({ client }) => {
    const { license } = await issueFor('ada@example.com')

    const response = await client.post('/api/v1/auth/verify').json({ token: license.key })

    response.assertStatus(200)
    response.assertBodyContains({
      ok: true,
      user: { email: 'ada@example.com', githubUsername: 'ada', plan: 'pro' },
      license: { status: 'active' },
    })
  })

  test('an unknown token is rejected', async ({ client }) => {
    const response = await client
      .post('/api/v1/auth/verify')
      .json({ token: 'izzy_pro_live_00000000000000000000000000000000' })

    response.assertStatus(401)
    response.assertBodyContains({ ok: false })
  })

  test('a cancelled license is rejected', async ({ client }) => {
    const { license } = await issueFor('ada@example.com')
    await new LicenseService().updateLicenseStatus('sub_1', 'cancelled')

    const response = await client.post('/api/v1/auth/verify').json({ token: license.key })

    response.assertStatus(401)
  })

  test('an empty body fails validation', async ({ client }) => {
    const response = await client.post('/api/v1/auth/verify').json({})

    response.assertStatus(422)
  })

  test('a malformed token fails validation', async ({ client }) => {
    const response = await client.post('/api/v1/auth/verify').json({ token: 'nope' })

    response.assertStatus(422)
  })
})
