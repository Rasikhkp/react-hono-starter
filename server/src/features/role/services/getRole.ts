import { db } from "@/db/database";
import { AppError, ERROR_TYPES } from "@/lib/error";
import { resolvePermissions } from "@/lib/permissions";

export const getRole = async (id: string) => {
  const role = await db
    .selectFrom("roles")
    .selectAll()
    .where("id", "=", id)
    .executeTakeFirst();

  if (!role) {
    throw new AppError(ERROR_TYPES.NOT_FOUND, "Role not found", 404);
  }

  return { ...role, permissions: resolvePermissions(role.permissions) };
};
