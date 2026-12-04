import { sql } from "kysely";
import type { Kysely } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable("jwt_denylist")
    .addColumn("id", "varchar(36)", (col) => col.primaryKey().notNull())
    .addColumn("jti", "varchar(36)")
    .addColumn("userId", "varchar(36)", (col) => col.notNull())
    .addColumn("revokedBefore", "timestamp")
    .addColumn("expiresAt", "timestamp", (col) => col.notNull())
    .addColumn("createdAt", "timestamp", (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP`),
    )
    .execute();

  await db.schema
    .createIndex("jwt_denylist_jti_unique")
    .unique()
    .on("jwt_denylist")
    .column("jti")
    .execute();

  await db.schema
    .createIndex("jwt_denylist_user_expires_idx")
    .on("jwt_denylist")
    .columns(["userId", "expiresAt"])
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable("jwt_denylist").execute();
}
