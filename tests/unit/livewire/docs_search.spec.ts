import { test } from '@japa/runner'
import Search from '../../../app/livewire/docs/search.js'

test.group('Docs search', () => {
  test('stays quiet below two characters', ({ assert }) => {
    const component = new Search()
    component.term = 'b'

    assert.deepEqual(component.results, [])
  })

  test('matches components case-insensitively', ({ assert }) => {
    const component = new Search()
    component.term = 'BUT'

    assert.deepEqual(
      component.results.map((result) => result.slug),
      ['button']
    )
  })

  test('searches layouts too, and tags the group', ({ assert }) => {
    const component = new Search()
    component.term = 'sidebar'

    const match = component.results.find((result) => result.slug === 'sidebar')
    assert.exists(match)
    assert.equal(match!.section, 'layouts')
    assert.equal(match!.href, '/docs/layouts/sidebar')
  })

  test('returns nothing for a term that matches nothing', ({ assert }) => {
    const component = new Search()
    component.term = 'zzzz'

    assert.deepEqual(component.results, [])
  })
})
