import type { HttpContext } from '@adonisjs/core/http'
import Stripe from 'stripe'
import env from '#start/env'

export default class PricingController {
  /**
   * Render the two plans. A user who already holds a valid license sees the
   * Pro card in its "you already own this" state.
   */
  async index({ view, auth }: HttpContext) {
    const user = auth.user
    if (user) {
      await user.load('licenses')
    }

    return view.render('pages/pricing', {
      isAuthenticated: auth.isAuthenticated,
      hasActiveLicense: user?.activeLicense !== null && user?.activeLicense !== undefined,
    })
  }

  /**
   * Open a Stripe Checkout session for the signed-in user and send them to it.
   */
  async checkout({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const stripe = new Stripe(env.get('STRIPE_SECRET_KEY'))

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: env.get('STRIPE_PRICE_ID'), quantity: 1 }],
      client_reference_id: String(user.id),
      customer_email: user.email,
      success_url: `${env.get('APP_URL')}/dashboard?checkout=success`,
      cancel_url: `${env.get('APP_URL')}/pricing`,
    })

    return response.redirect(session.url!)
  }
}
