import { sql } from "kysely";
import type { Kysely } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable("users")
    .addColumn("id", "varchar(36)", (col) => col.primaryKey().notNull())
    .addColumn("name", "varchar(100)", (col) => col.notNull())
    .addColumn("email", "varchar(50)", (col) => col.notNull().unique())
    .addColumn("password", "varchar(255)")
    .addColumn("isActive", "boolean", (col) => col.defaultTo(true))
    .addColumn("isEmailVerified", "boolean", (col) => col.defaultTo(false))
    .addColumn("googleSub", "varchar(255)", (col) => col.unique())
    .addColumn("avatar", "varchar(255)")
    .addColumn("createdAt", "timestamp", (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP`)
    )
    .addColumn("updatedAt", "timestamp", (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`)
    )
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable("users").execute();
}
