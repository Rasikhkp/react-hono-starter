import { db } from "@/db/database";
import { authUserFields, type AuthUser } from "@/lib/authUser";
import { readPermissionNames } from "@/lib/permissions";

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

  const roles = await db
    .selectFrom("user_roles")
    .innerJoin("roles", "roles.id", "user_roles.roleId")
    .select(["roles.id", "roles.name", "roles.permissions"])
    .where("user_roles.userId", "=", userId)
    .execute();

  return {
    ...row,
    hasPassword: row.hasPassword === 1,
    roles: roles.map(({ id, name }) => ({ id, name })),
    permissions: [
      ...new Set(roles.flatMap((role) => readPermissionNames(role.permissions))),
    ],
  };
}
