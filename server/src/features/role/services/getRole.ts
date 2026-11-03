import { db } from "@/db/database";
import { AppError, ERROR_TYPES } from "@/lib/error";

export const getRole = async (id: string) => {
  const role = await db
    .selectFrom("roles")
    .selectAll()
    .where("id", "=", id)
    .executeTakeFirst();

  if (!role) {
    throw new AppError(ERROR_TYPES.NOT_FOUND, "Role not found", 404);
  }

  const permissions = await db
    .selectFrom("role_permissions")
    .innerJoin("permissions", "permissions.id", "role_permissions.permissionId")
    .select([
      "permissions.id",
      "permissions.name",
      "permissions.resource",
      "permissions.action",
      "permissions.description",
    ])
    .where("role_permissions.roleId", "=", id)
    .execute();

  return { ...role, permissions };
};
