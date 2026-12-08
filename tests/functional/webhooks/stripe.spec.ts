import { test } from '@japa/runner'
import Stripe from 'stripe'
import testUtils from '@adonisjs/core/services/test_utils'
import env from '#start/env'
import User from '#models/user'
import License from '#models/license'

const KEY_PATTERN = /^izzy_pro_live_[0-9a-f]{32}$/

function sign(payload: object) {
  const body = JSON.stringify(payload)
  const header = Stripe.webhooks.generateTestHeaderString({
    payload: body,
    secret: env.get('STRIPE_WEBHOOK_SECRET'),
  })
  return { body, header }
}

function checkoutCompleted(overrides: Record<string, unknown> = {}) {
  return {
    id: 'evt_checkout_1',
    object: 'event',
    type: 'checkout.session.completed',
    data: {
      object: {
        id: 'cs_1',
        object: 'checkout.session',
        client_reference_id: null,
        customer: 'cus_1',
        subscription: 'sub_1',
        customer_details: { email: 'ada@example.com' },
        ...overrides,
      },
    },
  }
}

function subscriptionEvent(type: string, status: string) {
  return {
    id: `evt_${type}`,
    object: 'event',
    type,
    data: {
      object: {
        id: 'sub_1',
        object: 'subscription',
        status,
        current_period_end: Math.floor(Date.UTC(2030, 0, 1) / 1000),
      },
    },
  }
}

test.group('Stripe webhook', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('a request with no signature header is rejected', async ({ client }) => {
    const response = await client.post('/webhooks/stripe').json(checkoutCompleted())

    response.assertStatus(400)
  })

  test('a request with a bad signature is rejected', async ({ client }) => {
    const { body } = sign(checkoutCompleted())

    const response = await client
      .post('/webhooks/stripe')
      .header('stripe-signature', 't=1,v1=deadbeef')
      .header('content-type', 'application/json')
      .send(body)

    response.assertStatus(400)
  })

  test('checkout.session.completed issues a license for a known user', async ({
    assert,
    client,
  }) => {
    const user = await User.create({ email: 'ada@example.com' })
    const { body, header } = sign(checkoutCompleted({ client_reference_id: String(user.id) }))

    const response = await client
      .post('/webhooks/stripe')
      .header('stripe-signature', header)
      .header('content-type', 'application/json')
      .send(body)

    response.assertStatus(200)
    const license = await License.findByOrFail('subscription_id', 'sub_1')
    assert.equal(license.userId, user.id)
    assert.equal(license.status, 'active')
    assert.match(license.key, KEY_PATTERN)
  })

  test('a redelivered checkout event does not issue a second license', async ({
    assert,
    client,
  }) => {
    const user = await User.create({ email: 'ada@example.com' })
    const { body, header } = sign(checkoutCompleted({ client_reference_id: String(user.id) }))

    for (let i = 0; i < 2; i++) {
      await client
        .post('/webhooks/stripe')
        .header('stripe-signature', header)
        .header('content-type', 'application/json')
        .send(body)
    }

    assert.lengthOf(await License.all(), 1)
  })

  test('checkout.session.completed for an unknown email creates the user', async ({
    assert,
    client,
  }) => {
    const { body, header } = sign(checkoutCompleted())

    await client
      .post('/webhooks/stripe')
      .header('stripe-signature', header)
      .header('content-type', 'application/json')
      .send(body)

    const user = await User.findByOrFail('email', 'ada@example.com')
    assert.isNull(user.githubId)
    const license = await License.findByOrFail('subscription_id', 'sub_1')
    assert.equal(license.userId, user.id)
  })

  test('customer.subscription.deleted cancels the license', async ({ assert, client }) => {
    const checkout = sign(checkoutCompleted())
    await client
      .post('/webhooks/stripe')
      .header('stripe-signature', checkout.header)
      .header('content-type', 'application/json')
      .send(checkout.body)

    const deleted = sign(subscriptionEvent('customer.subscription.deleted', 'canceled'))
    await client
      .post('/webhooks/stripe')
      .header('stripe-signature', deleted.header)
      .header('content-type', 'application/json')
      .send(deleted.body)

    const license = await License.findByOrFail('subscription_id', 'sub_1')
    assert.equal(license.status, 'cancelled')
  })

  test('customer.subscription.updated with past_due downgrades the license', async ({
    assert,
    client,
  }) => {
    const checkout = sign(checkoutCompleted())
    await client
      .post('/webhooks/stripe')
      .header('stripe-signature', checkout.header)
      .header('content-type', 'application/json')
      .send(checkout.body)

    const updated = sign(subscriptionEvent('customer.subscription.updated', 'past_due'))
    await client
      .post('/webhooks/stripe')
      .header('stripe-signature', updated.header)
      .header('content-type', 'application/json')
      .send(updated.body)

    const license = await License.findByOrFail('subscription_id', 'sub_1')
    assert.equal(license.status, 'past_due')
  })

  test('an unhandled event type is acknowledged without touching the database', async ({
    assert,
    client,
  }) => {
    const { body, header } = sign({
      id: 'evt_other',
      object: 'event',
      type: 'invoice.paid',
      data: { object: { id: 'in_1', object: 'invoice' } },
    })

    const response = await client
      .post('/webhooks/stripe')
      .header('stripe-signature', header)
      .header('content-type', 'application/json')
      .send(body)

    response.assertStatus(200)
    assert.lengthOf(await License.all(), 0)
  })
})
