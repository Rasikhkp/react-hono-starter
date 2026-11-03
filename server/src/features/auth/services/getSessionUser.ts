import { db } from "@/db/database";
import { authUserFields, type AuthUser } from "@/lib/authUser";

export async function getSessionUser(
  userId: string
): Promise<AuthUser | null> {
  const row = await db
    .selectFrom("users")
    .select(authUserFields)
    .where("id", "=", userId)
    .executeTakeFirst();

  if (!row) {
    return null;
  }

  const [roles, permissions] = await Promise.all([
    db
      .selectFrom("user_roles")
      .innerJoin("roles", "roles.id", "user_roles.roleId")
      .select(["roles.id", "roles.name"])
      .where("user_roles.userId", "=", userId)
      .execute(),

    db
      .selectFrom("role_permissions")
      .innerJoin(
        "user_roles",
        "user_roles.roleId",
        "role_permissions.roleId"
      )
      .innerJoin(
        "permissions",
        "permissions.id",
        "role_permissions.permissionId"
      )
      .select("permissions.name")
      .distinct()
      .where("user_roles.userId", "=", userId)
      .execute(),
  ]);

  return {
    ...row,
    hasPassword: row.hasPassword === 1,
    roles,
    permissions: permissions.map((permission) => permission.name),
  };
}
