import type { Kysely } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable("auth_rate_limits")
    .addColumn("bucket", "varchar(128)", (col) => col.primaryKey().notNull())
    .addColumn("windowStartedAt", "timestamp", (col) => col.notNull())
    .addColumn("count", "integer", (col) => col.notNull())
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable("auth_rate_limits").execute();
}
