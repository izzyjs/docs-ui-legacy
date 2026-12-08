import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import GithubAuthService from '#services/github_auth_service'
import User from '#models/user'

const PROFILE = {
  id: '4242',
  nickName: 'ada',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  avatarUrl: 'https://avatars.githubusercontent.com/u/4242',
}

test.group('GithubAuthService', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('syncUser creates a fully populated user for a new profile', async ({ assert }) => {
    const user = await new GithubAuthService().syncUser(PROFILE)

    assert.equal(user.githubId, '4242')
    assert.equal(user.githubUsername, 'ada')
    assert.equal(user.fullName, 'Ada Lovelace')
    assert.equal(user.email, 'ada@example.com')
    assert.equal(user.avatarUrl, 'https://avatars.githubusercontent.com/u/4242')
  })

  test('syncUser updates an existing profile without creating a second user', async ({
    assert,
  }) => {
    await new GithubAuthService().syncUser(PROFILE)
    const updated = await new GithubAuthService().syncUser({
      ...PROFILE,
      name: 'Ada L.',
      avatarUrl: 'https://avatars.githubusercontent.com/u/4242?v=2',
    })

    assert.equal(updated.fullName, 'Ada L.')
    assert.equal(updated.avatarUrl, 'https://avatars.githubusercontent.com/u/4242?v=2')
    assert.lengthOf(await User.all(), 1)
  })

  test('syncUser adopts an orphan account created by a webhook', async ({ assert }) => {
    const orphan = await User.create({ email: 'ada@example.com' })

    const user = await new GithubAuthService().syncUser(PROFILE)

    assert.equal(user.id, orphan.id)
    assert.equal(user.githubId, '4242')
    assert.lengthOf(await User.all(), 1)
  })

  test('syncUser handles a profile with no display name', async ({ assert }) => {
    const user = await new GithubAuthService().syncUser({ ...PROFILE, name: null })

    assert.isNull(user.fullName)
    assert.equal(user.githubUsername, 'ada')
  })
})
