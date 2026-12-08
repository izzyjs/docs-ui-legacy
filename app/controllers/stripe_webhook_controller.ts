import type { HttpContext } from '@adonisjs/core/http'
import { inject } from '@adonisjs/core'
import { DateTime } from 'luxon'
import Stripe from 'stripe'
import env from '#start/env'
import LicenseService from '#services/license_service'

@inject()
export default class StripeWebhookController {
  constructor(private licenseService: LicenseService) {}

  /**
   * Verify the HMAC signature against the raw body, then dispatch the three
   * event types that move license state. Everything else is acknowledged.
   */
  async handle({ request, response }: HttpContext) {
    const rawBody = request.raw()
    if (!rawBody) {
      return response.badRequest({ error: 'Corpo da requisição ausente' })
    }

    const signature = request.header('stripe-signature')
    const stripe = new Stripe(env.get('STRIPE_SECRET_KEY'))

    let event: Stripe.Event
    try {
      event = stripe.webhooks.constructEvent(
        rawBody,
        signature ?? '',
        env.get('STRIPE_WEBHOOK_SECRET')
      )
    } catch {
      return response.badRequest({ error: 'Assinatura inválida' })
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        await this.licenseService.issueLicense({
          userId: session.client_reference_id ? Number(session.client_reference_id) : undefined,
          email: session.customer_details?.email ?? session.customer_email ?? '',
          customerId: String(session.customer ?? ''),
          subscriptionId: String(session.subscription ?? ''),
        })
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription & {
          current_period_end?: number
        }
        const grants = subscription.status === 'active' || subscription.status === 'trialing'
        await this.licenseService.updateLicenseStatus(
          subscription.id,
          grants ? 'active' : 'past_due',
          this.toDateTime(subscription.current_period_end)
        )
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription & {
          current_period_end?: number
        }
        await this.licenseService.updateLicenseStatus(
          subscription.id,
          'cancelled',
          this.toDateTime(subscription.current_period_end)
        )
        break
      }

      default:
        break
    }

    return response.ok({ received: true })
  }

  /**
   * Stripe sends period boundaries as unix seconds.
   */
  private toDateTime(seconds?: number): DateTime | undefined {
    return seconds ? DateTime.fromSeconds(seconds) : undefined
  }
}
