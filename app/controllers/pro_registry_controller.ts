import { readFile } from 'node:fs/promises'
import { join, normalize } from 'node:path'
import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'

const PRO_ROOT = 'storage/registry/pro'

export default class ProRegistryController {
  /**
   * Stream a Pro component's raw Edge markup. The license was already
   * validated by the proAuth middleware.
   */
  async show({ params, response }: HttpContext) {
    const segments = (params['*'] ?? []) as string[]
    const relativePath = segments.join('/')

    if (
      relativePath.length === 0 ||
      relativePath.includes('..') ||
      relativePath.startsWith('/') ||
      normalize(relativePath).startsWith('..')
    ) {
      return response.badRequest({ error: 'Caminho inválido' })
    }

    const absolutePath = join(app.makePath(PRO_ROOT), relativePath)

    let contents: string
    try {
      contents = await readFile(absolutePath, 'utf-8')
    } catch {
      return response.notFound({ error: 'Componente Pro não encontrado' })
    }

    response.header('content-type', 'text/plain; charset=utf-8')
    return response.ok(contents)
  }
}
