import { db } from "@/db/database";
import { AppError, ERROR_TYPES } from "@/lib/error";
import { toPermissionJson } from "@/lib/permissions";

type UpdateRole = {
  id: string;
  name: string;
  description?: string | null;
  permissions?: string[];
};

export const updateRole = async (input: UpdateRole) => {
  try {
    const result = await db
      .updateTable("roles")
      .set({
        name: input.name,
        description: input.description?.trim() || null,
        permissions: toPermissionJson(input.permissions ?? []),
      })
      .where("id", "=", input.id)
      .executeTakeFirst();

    if (Number(result.numUpdatedRows) === 0) {
      throw new AppError(ERROR_TYPES.NOT_FOUND, "Role not found", 404);
    }
  } catch (err: any) {
    if (err instanceof AppError) throw err;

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
