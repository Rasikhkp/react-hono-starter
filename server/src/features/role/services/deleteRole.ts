import { db } from "@/db/database";
import { AppError, ERROR_TYPES } from "@/lib/error";

export const deleteRole = async ({ id }: { id: string }) => {
  const usedByUser = await db
    .selectFrom("user_roles")
    .select("userId")
    .where("roleId", "=", id)
    .executeTakeFirst();

  if (usedByUser) {
    throw new AppError(
      ERROR_TYPES.ROLE_HAS_USERS,
      "Cannot delete role that is assigned to users",
      409
    );
  }

  await db.deleteFrom("role_permissions").where("roleId", "=", id).execute();

  const result = await db
    .deleteFrom("roles")
    .where("id", "=", id)
    .executeTakeFirst();

  if (Number(result.numDeletedRows) === 0) {
    throw new AppError(ERROR_TYPES.NOT_FOUND, "Role not found", 404);
  }
};
