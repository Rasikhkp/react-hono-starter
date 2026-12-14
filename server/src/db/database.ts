import { createPool } from 'mysql2'
import { Kysely, MysqlDialect, type MysqlPool } from 'kysely'
import type { DB } from "./schema"
import { env } from '../config/env'

const dialect = new MysqlDialect({
  pool: async () => createPool({
    database: env.DATABASE_NAME,
    host: env.DATABASE_HOST,
    user: env.DATABASE_USER,
    password: env.DATABASE_PASSWORD,
    port: env.DATABASE_PORT,
    // MySQL 8 + mysql2 3.26+: required on the Compose network without TLS.
    allowPublicKeyRetrieval: env.DATABASE_HOST === 'mysql',
  }) as unknown as MysqlPool
})

export const db = new Kysely<DB>({
  dialect,
})
