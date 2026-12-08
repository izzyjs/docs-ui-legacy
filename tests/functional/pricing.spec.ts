import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import LicenseService from '#services/license_service'
import User from '#models/user'

test.group('Pricing', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('an anonymous visitor is pointed at /login to buy', async ({ client }) => {
    const response = await client.get('/pricing')

    response.assertStatus(200)
    response.assertTextIncludes('/login')
  })

  test('a signed-in visitor gets the checkout form', async ({ client }) => {
    const user = await User.create({ email: 'ada@example.com' })

    const response = await client.get('/pricing').loginAs(user)

    response.assertStatus(200)
    response.assertTextIncludes('/pricing/checkout')
  })

  test('a licensed visitor is pointed at the dashboard', async ({ client }) => {
    const user = await User.create({ email: 'ada@example.com' })
    await new LicenseService().issueLicense({
      userId: user.id,
      email: user.email,
      customerId: 'cus_1',
      subscriptionId: 'sub_1',
    })

    const response = await client.get('/pricing').loginAs(user)

    response.assertStatus(200)
    response.assertTextIncludes('View my licence')
  })

  test('POST /pricing/checkout without a session redirects to /login', async ({ client }) => {
    const response = await client.post('/pricing/checkout').withCsrfToken().redirects(0)

    response.assertStatus(302)
    response.assertHeader('location', '/login')
  })

  test('GET / renders the landing hero', async ({ client }) => {
    const response = await client.get('/')

    response.assertStatus(200)
    response.assertTextIncludes('node ace ui:add button')
  })
})
