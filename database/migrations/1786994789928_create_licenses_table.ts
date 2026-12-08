import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'licenses'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
        .index()
      table.string('key', 80).notNullable().unique().index()
      table
        .enu('status', ['active', 'past_due', 'cancelled', 'lifetime'], {
          useNative: true,
          enumName: 'license_status',
        })
        .notNullable()
        .defaultTo('active')
        .index()
      table
        .enu('provider', ['stripe'], { useNative: true, enumName: 'license_provider' })
        .notNullable()
      table.string('customer_id', 100).nullable().index()
      table.string('subscription_id', 100).nullable().unique()
      table.timestamp('expires_at', { useTz: true }).nullable()

      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
    this.schema.raw('DROP TYPE IF EXISTS "license_status"')
    this.schema.raw('DROP TYPE IF EXISTS "license_provider"')
  }
}
