import type { HttpContext } from '@adonisjs/core/http'
import { inject } from '@adonisjs/core'
import { authVerifyValidator } from '#validators/auth_verify'
import LicenseService from '#services/license_service'

@inject()
export default class CliAuthController {
  constructor(private licenseService: LicenseService) {}

  /**
   * Tell the CLI whether a license key currently grants Pro access, and who
   * it belongs to.
   */
  async verify({ request, response }: HttpContext) {
    const { token } = await request.validateUsing(authVerifyValidator)

    const result = await this.licenseService.verifyToken(token)
    if (!result.valid) {
      return response.unauthorized({
        ok: false,
        message: 'Licença Pro inválida ou expirada.',
      })
    }

    const { user, license } = result

    return response.ok({
      ok: true,
      user: {
        email: user!.email,
        githubUsername: user!.githubUsername,
        fullName: user!.fullName,
        plan: 'pro',
      },
      license: {
        status: license!.status,
        expiresAt: license!.expiresAt ? license!.expiresAt.toISO() : null,
      },
    })
  }
}
