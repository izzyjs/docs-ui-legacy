import { randomBytes } from 'node:crypto'
import type { DateTime } from 'luxon'
import User from '#models/user'
import License from '#models/license'

export type LicenseStatus = 'active' | 'past_due' | 'cancelled'

export interface IssueLicensePayload {
  userId?: number
  email: string
  customerId: string
  subscriptionId: string
  isLifetime?: boolean
}

export interface VerifyTokenResult {
  valid: boolean
  user?: User
  license?: License
}

export const LICENSE_KEY_PREFIX = 'izzy_pro_live_'

/**
 * The only place license rows are created or mutated.
 */
export default class LicenseService {
  /**
   * Generate an immutable license key: the fixed prefix plus 32 hex chars.
   */
  private generateKey(): string {
    return `${LICENSE_KEY_PREFIX}${randomBytes(16).toString('hex')}`
  }

  /**
   * Resolve the buyer, creating an email-only account when the purchase
   * precedes their first GitHub login. That account is adopted on login.
   */
  private async resolveUser(payload: IssueLicensePayload): Promise<User> {
    if (payload.userId) {
      const byId = await User.find(payload.userId)
      if (byId) {
        return byId
      }
    }

    const byEmail = await User.findBy('email', payload.email)
    if (byEmail) {
      return byEmail
    }

    return User.create({ email: payload.email, githubId: null })
  }

  /**
   * Issue a license for a completed checkout. Idempotent per subscription id,
   * so Stripe redeliveries never mint a second key.
   */
  async issueLicense(payload: IssueLicensePayload): Promise<{ user: User; license: License }> {
    const user = await this.resolveUser(payload)

    const license = await License.firstOrCreate(
      { subscriptionId: payload.subscriptionId },
      {
        userId: user.id,
        key: this.generateKey(),
        provider: 'stripe',
        customerId: payload.customerId,
        status: payload.isLifetime ? 'lifetime' : 'active',
      }
    )

    return { user, license }
  }

  /**
   * Move a license to a new status, optionally stamping a new expiry.
   * Returns null when no license matches the subscription id.
   */
  async updateLicenseStatus(
    subscriptionId: string,
    status: LicenseStatus,
    expiresAt?: DateTime
  ): Promise<License | null> {
    const license = await License.findBy('subscription_id', subscriptionId)
    if (!license) {
      return null
    }

    license.status = status
    if (expiresAt) {
      license.expiresAt = expiresAt
    }
    await license.save()

    return license
  }

  /**
   * Look a license up by key and report whether it currently grants access.
   */
  async verifyToken(token: string): Promise<VerifyTokenResult> {
    const license = await License.query().where('key', token).preload('user').first()

    if (!license || !license.isValid) {
      return { valid: false }
    }

    return { valid: true, user: license.user, license }
  }
}
