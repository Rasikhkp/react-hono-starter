import { db } from "@/db/database";
import { AppError, ERROR_TYPES } from "@/lib/error";
import { toPermissionJson } from "@/lib/permissions";

type CreateRole = {
  name: string;
  description?: string | null;
  permissions?: string[];
};

export const createRole = async (input: CreateRole) => {
  const newRoleId = Bun.randomUUIDv7();

  try {
    await db
      .insertInto("roles")
      .values({
        id: newRoleId,
        name: input.name,
        description: input.description?.trim() || null,
        permissions: toPermissionJson(input.permissions ?? []),
      })
      .execute();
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

  return newRoleId;
};
