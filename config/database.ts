import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/lucid'

const dbConfig = defineConfig({
  /**
   * Default connection used for all queries.
   */
  connection: 'postgres',

  /**
   * Pretty-print SQL debug output in development logs.
   */
  prettyPrintDebugQueries: true,

  connections: {
    postgres: {
      client: 'pg',
      connection: {
        host: env.get('DB_HOST'),
        port: env.get('DB_PORT'),
        user: env.get('DB_USER'),
        password: env.get('DB_PASSWORD'),
        database: env.get('DB_DATABASE'),
      },
      migrations: {
        naturalSort: true,
        paths: ['database/migrations'],
      },
      /**
       * Regenerate `database/schema.ts` on every `migration:run`. Without
       * `rulesPaths` the rules file is silently ignored.
       */
      schemaGeneration: {
        outputPath: './database/schema.ts',
        rulesPaths: ['./database/schema_rules.ts'],
      },
      debug: app.inDev,
    },
  },
})

export default dbConfig
