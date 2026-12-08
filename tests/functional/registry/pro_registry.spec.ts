import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import testUtils from '@adonisjs/core/services/test_utils'
import LicenseService from '#services/license_service'
import User from '#models/user'

const PATH = '/api/v1/r/pro/pro-data-table.edge'

async function issueKey(subscriptionId = 'sub_1') {
  const user = await User.create({ email: `${subscriptionId}@example.com` })
  const { license } = await new LicenseService().issueLicense({
    userId: user.id,
    email: user.email,
    customerId: 'cus_1',
    subscriptionId,
  })
  return license
}

test.group('Pro registry', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('no Authorization header is rejected', async ({ client }) => {
    const response = await client.get(PATH)

    response.assertStatus(401)
  })

  test('an Authorization header without the Bearer prefix is rejected', async ({ client }) => {
    const license = await issueKey()

    const response = await client.get(PATH).header('authorization', license.key)

    response.assertStatus(401)
  })

  test('an unknown token is rejected', async ({ client }) => {
    const response = await client
      .get(PATH)
      .header('authorization', 'Bearer izzy_pro_live_00000000000000000000000000000000')

    response.assertStatus(401)
  })

  test('a cancelled license is rejected', async ({ client }) => {
    const license = await issueKey()
    await new LicenseService().updateLicenseStatus('sub_1', 'cancelled')

    const response = await client.get(PATH).header('authorization', `Bearer ${license.key}`)

    response.assertStatus(401)
  })

  test('an expired license is rejected', async ({ client }) => {
    const license = await issueKey()
    await new LicenseService().updateLicenseStatus(
      'sub_1',
      'active',
      DateTime.now().minus({ days: 1 })
    )

    const response = await client.get(PATH).header('authorization', `Bearer ${license.key}`)

    response.assertStatus(401)
  })

  test('an active license receives the raw edge markup', async ({ assert, client }) => {
    const license = await issueKey()

    const response = await client.get(PATH).header('authorization', `Bearer ${license.key}`)

    response.assertStatus(200)
    assert.include(response.header('content-type') as string, 'text/plain')
    response.assertTextIncludes('data-ui-component="pro-data-table"')
  })

  test('a lifetime license receives the file', async ({ client }) => {
    const user = await User.create({ email: 'lifetime@example.com' })
    const { license } = await new LicenseService().issueLicense({
      userId: user.id,
      email: user.email,
      customerId: 'cus_1',
      subscriptionId: 'sub_life',
      isLifetime: true,
    })

    const response = await client.get(PATH).header('authorization', `Bearer ${license.key}`)

    response.assertStatus(200)
  })

  test('a traversal path is rejected before any file read', async ({ client }) => {
    const license = await issueKey()

    const response = await client
      .get('/api/v1/r/pro/..%2F..%2Fpackage.json')
      .header('authorization', `Bearer ${license.key}`)

    response.assertStatus(400)
  })

  test('a missing file returns 404 for a valid license', async ({ client }) => {
    const license = await issueKey()

    const response = await client
      .get('/api/v1/r/pro/nope.edge')
      .header('authorization', `Bearer ${license.key}`)

    response.assertStatus(404)
  })
})
