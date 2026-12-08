import { type SchemaRules } from '@adonisjs/lucid/types/schema_generator'

export default {
  tables: {
    licenses: {
      columns: {
        status: { tsType: "'active' | 'past_due' | 'cancelled' | 'lifetime'" },
        provider: { tsType: "'stripe'" },
      },
    },
  },
} satisfies SchemaRules
