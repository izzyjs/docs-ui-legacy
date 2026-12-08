import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import app from '@adonisjs/core/services/app'
import { docsContent } from '../resources/docs/catalog.js'

interface RegistryFile {
  path: string
  type: string
}

interface RegistryItem {
  name: string
  type: string
  files: RegistryFile[]
  registryDependencies?: string[]
}

export default class RegistryBuild extends BaseCommand {
  static commandName = 'registry:build'
  static description = 'Publish the @izzyjs/ui registry into public/r'

  static options: CommandOptions = {
    startApp: true,
  }

  @flags.boolean({
    description: 'Compare without writing and exit 1 on the first difference',
  })
  declare check: boolean

  /**
   * The @izzyjs/ui package root. The exports map does not publish the
   * registry, so it is resolved from a published entrypoint instead.
   */
  private resolvePackageRoot(): string {
    const providerPath = fileURLToPath(import.meta.resolve('@izzyjs/ui/ui_provider'))
    return join(dirname(providerPath), '..', '..')
  }

  private async loadRegistry(packageRoot: string): Promise<RegistryItem[]> {
    const indexPath = join(packageRoot, 'build/src/registry/index.js')
    const module = await import(pathToFileURL(indexPath).href)
    return module.ui as RegistryItem[]
  }

  private async loadPackageVersion(packageRoot: string): Promise<string> {
    const manifest = JSON.parse(await readFile(join(packageRoot, 'package.json'), 'utf-8'))
    return manifest.version as string
  }

  /**
   * Every catalog entry must name a component that actually exists.
   */
  private assertCatalogIsCovered(registry: RegistryItem[]): boolean {
    const known = new Set(registry.map((item) => item.name))
    const orphans = docsContent.filter((entry) => !known.has(entry.name))

    if (orphans.length > 0) {
      for (const orphan of orphans) {
        this.logger.error(`docsContent entry "${orphan.name}" is not in the @izzyjs/ui registry`)
      }
      return false
    }

    return true
  }

  private buildIndex(registry: RegistryItem[], version: string) {
    const catalogByName = new Map(docsContent.map((entry) => [entry.name, entry]))

    return {
      version,
      generatedAt: new Date().toISOString(),
      items: registry.map((item) => {
        const entry = catalogByName.get(item.name)
        return {
          name: item.name,
          type: item.type,
          files: item.files,
          registryDependencies: item.registryDependencies ?? [],
          documented: entry !== undefined,
          title: entry?.title ?? null,
          description: entry?.description ?? null,
          pro: false,
        }
      }),
    }
  }

  private async readPublished(outputPath: string): Promise<string | null> {
    try {
      return await readFile(outputPath, 'utf-8')
    } catch {
      return null
    }
  }

  private async publish(outputPath: string, contents: string): Promise<void> {
    await mkdir(dirname(outputPath), { recursive: true })
    await writeFile(outputPath, contents, 'utf-8')
  }

  async run() {
    const packageRoot = this.resolvePackageRoot()
    const registry = await this.loadRegistry(packageRoot)

    if (!this.assertCatalogIsCovered(registry)) {
      this.exitCode = 1
      return
    }

    const outputRoot = app.publicPath('r')
    let written = 0

    for (const item of registry) {
      for (const file of item.files) {
        const source = await readFile(join(packageRoot, 'build/registry', file.path), 'utf-8')
        const outputPath = join(outputRoot, file.path)

        if (this.check) {
          if ((await this.readPublished(outputPath)) !== source) {
            this.logger.error(`registry drift: ${file.path}`)
            this.exitCode = 1
            return
          }
          continue
        }

        await this.publish(outputPath, source)
        written += 1
      }
    }

    const version = await this.loadPackageVersion(packageRoot)
    const index = this.buildIndex(registry, version)
    const indexPath = join(outputRoot, 'index.json')

    if (this.check) {
      const published = await this.readPublished(indexPath)
      if (published === null) {
        this.logger.error('registry drift: index.json is missing')
        this.exitCode = 1
        return
      }

      const publishedIndex = JSON.parse(published)
      // `generatedAt` changes on every run and is not part of the comparison.
      if (
        JSON.stringify({ ...publishedIndex, generatedAt: null }) !==
        JSON.stringify({ ...index, generatedAt: null })
      ) {
        this.logger.error('registry drift: index.json')
        this.exitCode = 1
        return
      }

      this.logger.success(`registry is in sync (${registry.length} components)`)
      return
    }

    await this.publish(indexPath, `${JSON.stringify(index, null, 2)}\n`)
    this.logger.success(`published ${written} files for ${registry.length} components`)
  }
}
