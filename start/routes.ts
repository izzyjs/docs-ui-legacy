import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import { authVerifyThrottle, registryProThrottle } from '#start/limiter'

/**
 * Public pages
 */
router.get('/', [controllers.Home, 'index']).as('home')
router.get('/pricing', [controllers.Pricing, 'index']).as('pricing.index')
router.get('/docs', [controllers.Docs, 'index']).as('docs.index')
router.get('/docs/:section/:slug', [controllers.Docs, 'show']).as('docs.show')

// Redirects for moved guide pages
router.get('/docs/guides/principles', ({ response }) => {
  response.redirect('/docs/guides/how-izzy-works', true)
})
router.get('/docs/guides/patterns', ({ response }) => {
  response.redirect('/docs/guides/component-anatomy', true)
})
router.get('/docs/guides/runtime', ({ response }) => {
  response.redirect('/docs/guides/browser-primitives', true)
})
router.get('/docs/guides/customization', ({ response }) => {
  response.redirect('/docs/guides/styling-components', true)
})
router.get('/docs/guides/theming', ({ response }) => {
  response.redirect('/docs/guides/theme', true)
})

/**
 * Authentication — GitHub OAuth only
 */
router
  .group(() => {
    router.on('/login').render('pages/auth/login').as('login')
    router
      .get('/auth/github/redirect', [controllers.GithubAuth, 'redirect'])
      .as('auth.github.redirect')
    router
      .get('/auth/github/callback', [controllers.GithubAuth, 'callback'])
      .as('auth.github.callback')
  })
  .use(middleware.guest())

/**
 * Authenticated area
 */
router
  .group(() => {
    router.livewire('/dashboard', 'dashboard').as('dashboard')
    router.post('/pricing/checkout', [controllers.Pricing, 'checkout']).as('pricing.checkout')
    router.post('/logout', [controllers.Logout, 'handle']).as('logout')
  })
  .use(middleware.auth())

router.post('/webhooks/stripe', [controllers.StripeWebhook, 'handle']).as('webhooks.stripe')

router
  .post('/api/v1/auth/verify', [controllers.CliAuth, 'verify'])
  .as('api.auth.verify')
  .use(authVerifyThrottle)

router
  .get('/api/v1/r/pro/*', [controllers.ProRegistry, 'show'])
  .as('registry.pro')
  .use([middleware.proAuth(), registryProThrottle])
