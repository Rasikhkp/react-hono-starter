import type { Kysely } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema.alterTable("permissions").dropColumn("description").execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable("permissions")
    .addColumn("description", "varchar(255)")
    .execute();
}
