import { db } from "@/db/database";
import { AppError, ERROR_TYPES } from "@/lib/error";

type UpdateRole = {
  id: string;
  name: string;
  description?: string | null;
  permissionIds?: string[];
};

export const updateRole = async (input: UpdateRole) => {
  try {
    const result = await db
      .updateTable("roles")
      .set({
        name: input.name,
        description: input.description?.trim() || null,
      })
      .where("id", "=", input.id)
      .executeTakeFirst();

    if (Number(result.numUpdatedRows) === 0) {
      throw new AppError(ERROR_TYPES.NOT_FOUND, "Role not found", 404);
    }

    await db
      .deleteFrom("role_permissions")
      .where("roleId", "=", input.id)
      .execute();

    if (input.permissionIds && input.permissionIds.length > 0) {
      await db
        .insertInto("role_permissions")
        .values(
          input.permissionIds.map((permissionId) => ({
            roleId: input.id,
            permissionId,
          }))
        )
        .execute();
    }
  } catch (err: any) {
    if (err.code === "ER_DUP_ENTRY") {
      throw new AppError(
        ERROR_TYPES.ROLE_ALREADY_EXISTS,
        "A role with this name already exists",
        409
      );
    }
    throw err;
  }
};
