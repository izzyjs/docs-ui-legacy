import { DateTime } from 'luxon'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { LicenseSchema } from '#database/schema'
import User from '#models/user'

/**
 * A Pro license. The key is immutable once issued: it is revealed and copied
 * from the dashboard, never regenerated.
 */
export default class License extends LicenseSchema {
  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  /**
   * A license grants access when it is active or lifetime and has either no
   * expiry or an expiry in the future.
   */
  get isValid(): boolean {
    const grants = this.status === 'active' || this.status === 'lifetime'
    if (!grants) {
      return false
    }
    return this.expiresAt === null || this.expiresAt > DateTime.now()
  }

  /**
   * The key with everything after the 18th character replaced by bullets.
   */
  get maskedKey(): string {
    return `${this.key.slice(0, 18)}••••••••`
  }
}
