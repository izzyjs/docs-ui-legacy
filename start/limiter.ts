/*
|--------------------------------------------------------------------------
| Define HTTP limiters
|--------------------------------------------------------------------------
|
| `limiter.define` returns the middleware itself, so these values are passed
| straight to `.use()` on a route.
|
*/

import limiter from '@adonisjs/limiter/services/main'

/**
 * The CLI verify endpoint is anonymous, so it is limited per IP.
 */
export const authVerifyThrottle = limiter.define('auth_verify', () => {
  return limiter.allowRequests(10).every('1 minute')
})

/**
 * The Pro registry endpoint is limited per Bearer token, falling back to the
 * IP address for requests that carry no credential.
 */
export const registryProThrottle = limiter.define('registry_pro', (ctx) => {
  const authorization = ctx.request.header('authorization') ?? ''
  const key = authorization.startsWith('Bearer ') ? authorization.slice(7) : ctx.request.ip()

  return limiter.allowRequests(60).every('1 minute').usingKey(key)
})
