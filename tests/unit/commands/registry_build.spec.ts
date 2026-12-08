import { test } from '@japa/runner'
import { readFile, writeFile, rm, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import app from '@adonisjs/core/services/app'
import ace from '@adonisjs/core/services/ace'
import RegistryBuild from '../../../commands/registry_build.js'

const OUTPUT_DIR = app.publicPath('r')

async function runBuild(args: string[] = []) {
  const command = await ace.create(RegistryBuild, args)
  await command.exec()
  return command
}

async function packageRegistry() {
  const module = await import(
    new URL('../../../node_modules/@izzyjs/ui/build/src/registry/index.js', import.meta.url).href
  )
  return module.ui as { name: string; files: { path: string }[] }[]
}

test.group('registry:build', (group) => {
  group.each.timeout(6000)

  group.each.setup(async () => {
    await rm(OUTPUT_DIR, { recursive: true, force: true })
  })

  group.teardown(async () => {
    await mkdir(OUTPUT_DIR, { recursive: true })
    await writeFile(join(OUTPUT_DIR, '.gitkeep'), '')
  })

  test('writes one file per registry file path', async ({ assert }) => {
    await runBuild()
    const registry = await packageRegistry()

    for (const item of registry) {
      for (const file of item.files) {
        const written = await readFile(join(OUTPUT_DIR, file.path), 'utf-8')
        assert.isString(written)
      }
    }
  })

  test('written files are byte-identical to the package source', async ({ assert }) => {
    await runBuild()
    const source = await readFile(
      new URL('../../../node_modules/@izzyjs/ui/build/registry/button.edge', import.meta.url),
      'utf-8'
    )
    const written = await readFile(join(OUTPUT_DIR, 'button.edge'), 'utf-8')

    assert.equal(written, source)
  })

  test('index.json carries one entry per registry component', async ({ assert }) => {
    await runBuild()
    const registry = await packageRegistry()
    const index = JSON.parse(await readFile(join(OUTPUT_DIR, 'index.json'), 'utf-8'))

    assert.isString(index.version)
    assert.isString(index.generatedAt)
    assert.lengthOf(index.items, registry.length)
    assert.isTrue(index.items.every((item: { pro: boolean }) => item.pro === false))
  })

  test('--check exits 0 right after a full build', async ({ assert }) => {
    await runBuild()
    const command = await runBuild(['--check'])

    assert.equal(command.exitCode, 0)
  })

  test('--check exits 1 when a published file drifted', async ({ assert }) => {
    await runBuild()
    await writeFile(join(OUTPUT_DIR, 'button.edge'), 'drifted', 'utf-8')

    const command = await runBuild(['--check'])

    assert.equal(command.exitCode, 1)
  })
})
