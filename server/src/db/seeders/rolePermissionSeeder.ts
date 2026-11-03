import { db } from "../database";
import { PREDEFINED_PERMISSIONS } from "./predefinedPermissions";

export const rolePermissionSeeder = async (): Promise<string[]> => {
  console.log("Seeding roles and permissions...");

  const existingPermissions = await db
    .selectFrom("permissions")
    .select(["id", "name"])
    .execute();

  const existingNames = new Set(existingPermissions.map((p) => p.name));

  const newPermissions = PREDEFINED_PERMISSIONS.filter(
    (permission) => !existingNames.has(permission.name)
  ).map((permission) => ({
    id: Bun.randomUUIDv7(),
    ...permission,
  }));

  if (newPermissions.length > 0) {
    await db.insertInto("permissions").values(newPermissions).execute();
    console.log(`Inserted ${newPermissions.length} new permissions`);
  }

  for (const permission of PREDEFINED_PERMISSIONS) {
    if (!existingNames.has(permission.name)) continue;

    await db
      .updateTable("permissions")
      .set({
        description: permission.description,
        resource: permission.resource,
        action: permission.action,
      })
      .where("name", "=", permission.name)
      .execute();
  }

  let superAdminRole = await db
    .selectFrom("roles")
    .selectAll()
    .where("name", "=", "Super Admin")
    .executeTakeFirst();

  if (!superAdminRole) {
    await db
      .insertInto("roles")
      .values({
        id: Bun.randomUUIDv7(),
        name: "Super Admin",
        description: "Full system access",
      })
      .execute();

    superAdminRole = await db
      .selectFrom("roles")
      .selectAll()
      .where("name", "=", "Super Admin")
      .executeTakeFirst();

    if (!superAdminRole) {
      throw new Error("Failed to create Super Admin role");
    }

    console.log("Created Super Admin role");
  }

  const allPermissions = await db
    .selectFrom("permissions")
    .select("id")
    .execute();

  const existingRolePermissions = await db
    .selectFrom("role_permissions")
    .select("permissionId")
    .where("roleId", "=", superAdminRole.id)
    .execute();

  const existingPermissionIds = new Set(
    existingRolePermissions.map((rp) => rp.permissionId)
  );

  const newRolePermissions = allPermissions
    .filter((permission) => !existingPermissionIds.has(permission.id))
    .map((permission) => ({
      roleId: superAdminRole.id,
      permissionId: permission.id,
    }));

  if (newRolePermissions.length > 0) {
    await db
      .insertInto("role_permissions")
      .values(newRolePermissions)
      .execute();
    console.log(
      `Assigned ${newRolePermissions.length} permissions to Super Admin`
    );
  }

  console.log("Roles and permissions seeding complete");

  return [superAdminRole.id];
};
