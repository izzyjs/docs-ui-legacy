import vine from '@vinejs/vine'

/**
 * Validates the license key posted by the CLI. `vine.create` is the current
 * API; `vine.compile` is deprecated.
 */
export const authVerifyValidator = vine.create({
  token: vine
    .string()
    .trim()
    .regex(/^izzy_pro_live_[0-9a-f]{32}$/),
})
