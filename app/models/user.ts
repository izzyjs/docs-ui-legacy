import { UserSchema } from '#database/schema'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import License from '#models/license'

/**
 * User model represents a user in the application.
 * Authentication is exclusively GitHub OAuth; `withAuthFinder` stays for the
 * session guard contract, no route calls `verifyCredentials`.
 */
export default class User extends compose(UserSchema, withAuthFinder(hash)) {
  @hasMany(() => License)
  declare licenses: HasMany<typeof License>

  /**
   * Get the user's initials from their full name, GitHub handle or email.
   */
  get initials(): string {
    if (this.fullName) {
      const [first, last] = this.fullName.split(' ')
      if (first && last) {
        return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
      }
      return first.slice(0, 2).toUpperCase()
    }

    if (this.githubUsername) {
      return this.githubUsername.slice(0, 2).toUpperCase()
    }

    return this.email.split('@')[0].slice(0, 2).toUpperCase()
  }

  /**
   * The first preloaded license that currently grants access, if any.
   * Requires `licenses` to have been preloaded.
   */
  get activeLicense(): License | null {
    if (!this.licenses) {
      return null
    }
    return this.licenses.find((license) => license.isValid) ?? null
  }
}
