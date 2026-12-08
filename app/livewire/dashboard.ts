import { Component } from 'adonisjs-livewire'
import type License from '#models/license'
import type User from '#models/user'

/**
 * Full-page license panel. `revealed` is the only serialized property, so the
 * key never reaches the browser until the user asks for it.
 */
export default class Dashboard extends Component {
  revealed: boolean = false

  get user(): User {
    return this.ctx.auth.user!
  }

  get license(): License | null {
    return this.user.activeLicense
  }

  get displayKey(): string {
    const license = this.license
    if (!license) {
      return ''
    }
    return this.revealed ? license.key : license.maskedKey
  }

  reveal() {
    this.revealed = true
  }

  async render() {
    await this.user.load('licenses')

    return this.view.render('livewire/dashboard', {
      user: this.user,
      license: this.license,
      displayKey: this.displayKey,
    })
  }
}
