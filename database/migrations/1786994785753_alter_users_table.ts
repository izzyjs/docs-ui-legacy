import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('github_id', 100).nullable().unique()
      table.string('github_username', 100).nullable().index()
      table.string('avatar_url', 500).nullable()
      table.string('password', 255).nullable().alter()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('github_id')
      table.dropColumn('github_username')
      table.dropColumn('avatar_url')
      table.string('password', 255).notNullable().alter()
    })
  }
}
