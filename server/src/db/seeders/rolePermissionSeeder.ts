import { PERMISSIONS, toPermissionJson } from "@/lib/permissions";
import { db } from "../database";

export const rolePermissionSeeder = async (): Promise<string[]> => {
  console.log("Seeding roles and permissions...");

  const permissions = toPermissionJson(
    PERMISSIONS.map((permission) => permission.name)
  );

  const existingRole = await db
    .selectFrom("roles")
    .select("id")
    .where("name", "=", "Super Admin")
    .executeTakeFirst();

  if (!existingRole) {
    const id = Bun.randomUUIDv7();

    await db
      .insertInto("roles")
      .values({
        id,
        name: "Super Admin",
        description: "Full system access",
        permissions,
      })
      .execute();

    console.log("Created Super Admin role");
    console.log("Roles and permissions seeding complete");
    return [id];
  }

  await db
    .updateTable("roles")
    .set({ permissions })
    .where("id", "=", existingRole.id)
    .execute();

  console.log("Roles and permissions seeding complete");
  return [existingRole.id];
};
