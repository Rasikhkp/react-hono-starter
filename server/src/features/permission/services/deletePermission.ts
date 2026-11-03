import { db } from "@/db/database";
import { AppError, ERROR_TYPES } from "@/lib/error";

export const deletePermission = async ({ id }: { id: string }) => {
  const usedByRole = await db
    .selectFrom("role_permissions")
    .select("roleId")
    .where("permissionId", "=", id)
    .executeTakeFirst();

  if (usedByRole) {
    throw new AppError(
      ERROR_TYPES.PERMISSION_ASSIGNED_TO_ROLE,
      "Cannot delete permission that is assigned to a role",
      409
    );
  }

  const result = await db
    .deleteFrom("permissions")
    .where("id", "=", id)
    .executeTakeFirst();

  if (Number(result.numDeletedRows) === 0) {
    throw new AppError(
      ERROR_TYPES.NOT_FOUND,
      "Permission not found",
      404
    );
  }
};
