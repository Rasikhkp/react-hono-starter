import { sql } from "kysely";
import type { Kysely } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable("refresh_tokens")
    .addColumn("id", "varchar(36)", (col) => col.primaryKey().notNull())
    .addColumn("userId", "varchar(36)", (col) =>
      col.references("users.id").onDelete("cascade").notNull()
    )
    .addColumn("tokenHash", "varchar(64)", (col) => col.notNull())
    .addColumn("isRevoked", "boolean", (col) => col.defaultTo(false))
    .addColumn("expiresAt", "timestamp", (col) => col.notNull())
    .addColumn("createdAt", "timestamp", (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP`)
    )
    .addColumn("updatedAt", "timestamp", (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`)
    )
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable("refresh_tokens").execute();
}
