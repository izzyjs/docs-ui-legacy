import { test } from '@japa/runner'
import { readFile } from 'node:fs/promises'
import ace from '@adonisjs/core/services/ace'
import RegistryBuild from '../../../commands/registry_build.js'

test.group('Public registry', (group) => {
  /**
   * These tests read what `registry:build` published, so publish it first —
   * `public/r/**` is git-ignored and may be absent on a clean checkout.
   */
  group.setup(async () => {
    const command = await ace.create(RegistryBuild, [])
    await command.exec()
  })

  test('GET /r/index.json describes the published registry', async ({ assert, client }) => {
    const response = await client.get('/r/index.json')

    response.assertStatus(200)
    const body = response.body()
    assert.isString(body.version)
    assert.isString(body.generatedAt)
    assert.isArray(body.items)
    assert.isAbove(body.items.length, 0)
  })

  test('every index entry carries a name, files and pro:false', async ({ assert, client }) => {
    const response = await client.get('/r/index.json')

    for (const item of response.body().items) {
      assert.isString(item.name)
      assert.isArray(item.files)
      assert.isFalse(item.pro)
    }
  })

  test('GET /r/button.edge matches the package source byte for byte', async ({
    assert,
    client,
  }) => {
    const source = await readFile(
      new URL('../../../node_modules/@izzyjs/ui/build/registry/button.edge', import.meta.url),
      'utf-8'
    )

    const response = await client.get('/r/button.edge')

    response.assertStatus(200)
    assert.equal(response.text(), source)
  })

  test('GET /r/button/group.edge serves a nested component file', async ({ client }) => {
    const response = await client.get('/r/button/group.edge')

    response.assertStatus(200)
  })

  test('GET /r/inexistente.edge is a 404', async ({ client }) => {
    const response = await client.get('/r/inexistente.edge')

    response.assertStatus(404)
  })
})
