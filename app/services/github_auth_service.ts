import User from '#models/user'

export interface GithubProfile {
  id: string
  nickName: string
  name: string | null
  email: string
  avatarUrl: string | null
}

/**
 * Turns a GitHub OAuth profile into a persisted user. Extracted from the
 * controller so the upsert branching is unit-testable — `@adonisjs/ally`
 * ships no test fake.
 */
export default class GithubAuthService {
  /**
   * Find by GitHub id, then by email (adopting an account created by a
   * pre-login purchase), then create. Always refreshes the profile fields.
   */
  async syncUser(profile: GithubProfile): Promise<User> {
    const user =
      (await User.findBy('github_id', profile.id)) ??
      (await User.findBy('email', profile.email)) ??
      new User()

    user.githubId = profile.id
    user.githubUsername = profile.nickName
    user.fullName = profile.name
    user.email = profile.email
    user.avatarUrl = profile.avatarUrl
    await user.save()

    return user
  }
}
