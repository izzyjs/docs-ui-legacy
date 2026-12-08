import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import License from '#models/license'

function makeLicense(attrs: Partial<License> = {}) {
  const license = new License()
  license.key = 'izzy_pro_live_0123456789abcdef0123456789abcdef'
  license.status = 'active'
  license.expiresAt = null
  Object.assign(license, attrs)
  return license
}

test.group('License model', () => {
  test('isValid is true for an active license with no expiry', async ({ assert }) => {
    assert.isTrue(makeLicense().isValid)
  })

  test('isValid is true for a lifetime license', async ({ assert }) => {
    assert.isTrue(makeLicense({ status: 'lifetime' }).isValid)
  })

  test('isValid is false for a cancelled license', async ({ assert }) => {
    assert.isFalse(makeLicense({ status: 'cancelled' }).isValid)
  })

  test('isValid is false for a past_due license', async ({ assert }) => {
    assert.isFalse(makeLicense({ status: 'past_due' }).isValid)
  })

  test('isValid is false when expiresAt is in the past', async ({ assert }) => {
    assert.isFalse(makeLicense({ expiresAt: DateTime.now().minus({ days: 1 }) }).isValid)
  })

  test('isValid is true when expiresAt is in the future', async ({ assert }) => {
    assert.isTrue(makeLicense({ expiresAt: DateTime.now().plus({ days: 1 }) }).isValid)
  })

  test('maskedKey keeps the prefix and hides the secret', async ({ assert }) => {
    assert.equal(makeLicense().maskedKey, 'izzy_pro_live_0123••••••••')
  })
})
