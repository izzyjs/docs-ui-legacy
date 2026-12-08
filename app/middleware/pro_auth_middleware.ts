import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { inject } from '@adonisjs/core'
import LicenseService from '#services/license_service'
import type License from '#models/license'
import type User from '#models/user'

const UNAUTHORIZED_MESSAGE =
  'Licença Pro inválida ou expirada. Assine em https://ui.izzyjs.com/pricing'

/**
 * Gates the Pro registry behind a Bearer license key and puts the resolved
 * license and its owner on the context.
 */
@inject()
export default class ProAuthMiddleware {
  constructor(private licenseService: LicenseService) {}

  async handle(ctx: HttpContext, next: NextFn) {
    const authorization = ctx.request.header('authorization')

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return ctx.response.unauthorized({ error: UNAUTHORIZED_MESSAGE })
    }

    const result = await this.licenseService.verifyToken(authorization.slice(7))
    if (!result.valid) {
      return ctx.response.unauthorized({ error: UNAUTHORIZED_MESSAGE })
    }

    ctx.license = result.license
    ctx.proUser = result.user

    return next()
  }
}

declare module '@adonisjs/core/http' {
  export interface HttpContext {
    license?: License
    proUser?: User
  }
}
