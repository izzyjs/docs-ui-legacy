import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import testUtils from '@adonisjs/core/services/test_utils'
import LicenseService from '#services/license_service'
import User from '#models/user'
import License from '#models/license'

const KEY_PATTERN = /^izzy_pro_live_[0-9a-f]{32}$/

test.group('LicenseService', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('issueLicense generates a well-formed key', async ({ assert }) => {
    const service = new LicenseService()
    const { license } = await service.issueLicense({
      email: 'ada@example.com',
      customerId: 'cus_1',
      subscriptionId: 'sub_1',
    })

    assert.match(license.key, KEY_PATTERN)
    assert.equal(license.status, 'active')
    assert.equal(license.provider, 'stripe')
  })

  test('issueLicense is idempotent per subscription id', async ({ assert }) => {
    const service = new LicenseService()
    const first = await service.issueLicense({
      email: 'ada@example.com',
      customerId: 'cus_1',
      subscriptionId: 'sub_1',
    })
    const second = await service.issueLicense({
      email: 'ada@example.com',
      customerId: 'cus_1',
      subscriptionId: 'sub_1',
    })

    assert.equal(first.license.id, second.license.id)
    assert.equal(first.license.key, second.license.key)
    assert.lengthOf(await License.all(), 1)
  })

  test('issueLicense stores lifetime status when asked', async ({ assert }) => {
    const service = new LicenseService()
    const { license } = await service.issueLicense({
      email: 'ada@example.com',
      customerId: 'cus_1',
      subscriptionId: 'sub_1',
      isLifetime: true,
    })

    assert.equal(license.status, 'lifetime')
  })

  test('issueLicense attaches to an existing user found by id', async ({ assert }) => {
    const user = await User.create({ email: 'ada@example.com', fullName: 'Ada Lovelace' })
    const service = new LicenseService()
    const { license } = await service.issueLicense({
      userId: user.id,
      email: 'someone-else@example.com',
      customerId: 'cus_1',
      subscriptionId: 'sub_1',
    })

    assert.equal(license.userId, user.id)
    assert.lengthOf(await User.all(), 1)
  })

  test('issueLicense creates an email-only user when nobody matches', async ({ assert }) => {
    const service = new LicenseService()
    const { user } = await service.issueLicense({
      email: 'new@example.com',
      customerId: 'cus_1',
      subscriptionId: 'sub_1',
    })

    assert.equal(user.email, 'new@example.com')
    assert.isNull(user.githubId)
  })

  test('verifyToken accepts an active license with no expiry', async ({ assert }) => {
    const service = new LicenseService()
    const { license } = await service.issueLicense({
      email: 'ada@example.com',
      customerId: 'cus_1',
      subscriptionId: 'sub_1',
    })

    const result = await service.verifyToken(license.key)

    assert.isTrue(result.valid)
    assert.equal(result.user!.email, 'ada@example.com')
    assert.equal(result.license!.id, license.id)
  })

  test('verifyToken accepts a lifetime license', async ({ assert }) => {
    const service = new LicenseService()
    const { license } = await service.issueLicense({
      email: 'ada@example.com',
      customerId: 'cus_1',
      subscriptionId: 'sub_1',
      isLifetime: true,
    })

    const result = await service.verifyToken(license.key)
    assert.isTrue(result.valid)
  })

  test('verifyToken rejects a cancelled license', async ({ assert }) => {
    const service = new LicenseService()
    const { license } = await service.issueLicense({
      email: 'ada@example.com',
      customerId: 'cus_1',
      subscriptionId: 'sub_1',
    })
    await service.updateLicenseStatus('sub_1', 'cancelled')

    const result = await service.verifyToken(license.key)
    assert.isFalse(result.valid)
  })

  test('verifyToken rejects a past_due license', async ({ assert }) => {
    const service = new LicenseService()
    const { license } = await service.issueLicense({
      email: 'ada@example.com',
      customerId: 'cus_1',
      subscriptionId: 'sub_1',
    })
    await service.updateLicenseStatus('sub_1', 'past_due')

    const result = await service.verifyToken(license.key)
    assert.isFalse(result.valid)
  })

  test('verifyToken rejects an expired license', async ({ assert }) => {
    const service = new LicenseService()
    const { license } = await service.issueLicense({
      email: 'ada@example.com',
      customerId: 'cus_1',
      subscriptionId: 'sub_1',
    })
    await service.updateLicenseStatus('sub_1', 'active', DateTime.now().minus({ days: 1 }))

    const result = await service.verifyToken(license.key)
    assert.isFalse(result.valid)
  })

  test('verifyToken rejects an unknown key', async ({ assert }) => {
    const service = new LicenseService()

    const result = await service.verifyToken('izzy_pro_live_00000000000000000000000000000000')

    assert.isFalse(result.valid)
    assert.isUndefined(result.user)
  })

  test('updateLicenseStatus returns null for an unknown subscription id', async ({ assert }) => {
    const service = new LicenseService()

    assert.isNull(await service.updateLicenseStatus('sub_unknown', 'cancelled'))
  })
})
