import type { HttpContext } from '@adonisjs/core/http'
import { docsContent, layoutsContent } from '../../resources/docs/catalog.js'

export default class HomeController {
  async index({ view }: HttpContext) {
    const componentCount = docsContent.length
    const layoutCount = layoutsContent.length

    return view.render('pages/home', {
      componentCount,
      layoutCount,
    })
  }
}
