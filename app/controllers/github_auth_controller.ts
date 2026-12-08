import type { HttpContext } from '@adonisjs/core/http'
import { inject } from '@adonisjs/core'
import logger from '@adonisjs/core/services/logger'
import GithubAuthService from '#services/github_auth_service'

@inject()
export default class GithubAuthController {
  constructor(private githubAuthService: GithubAuthService) {}

  /**
   * Send the visitor to GitHub's authorization screen.
   */
  async redirect({ ally }: HttpContext) {
    return ally.use('github').redirect((request) => {
      request.scopes(['read:user', 'user:email'])
    })
  }

  /**
   * Handle GitHub's callback: reject every failure mode with a flash message,
   * then upsert the user and open a session.
   */
  async callback({ ally, auth, response, session }: HttpContext) {
    const github = ally.use('github')

    if (github.accessDenied()) {
      session.flash('error', 'Autorização cancelada no GitHub.')
      return response.redirect().toRoute('login')
    }

    if (github.stateMisMatch()) {
      session.flash('error', 'A sessão de login expirou. Tente novamente.')
      return response.redirect().toRoute('login')
    }

    if (github.hasError()) {
      session.flash('error', github.getError()!)
      return response.redirect().toRoute('login')
    }

    try {
      const profile = await github.user()

      if (!profile.email) {
        session.flash(
          'error',
          'Seu e-mail do GitHub está privado. Torne-o público ou autorize o escopo user:email.'
        )
        return response.redirect().toRoute('login')
      }

      const user = await this.githubAuthService.syncUser({
        id: profile.id,
        nickName: profile.nickName,
        name: profile.name || null,
        email: profile.email,
        avatarUrl: profile.avatarUrl,
      })

      await auth.use('web').login(user)

      return response.redirect().toRoute('dashboard')
    } catch (error) {
      logger.error({ err: error }, 'GitHub OAuth callback failed')
      session.flash('error', 'Não foi possível concluir o login.')
      return response.redirect().toRoute('login')
    }
  }
}
