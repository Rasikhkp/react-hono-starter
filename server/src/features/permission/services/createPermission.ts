import { db } from "@/db/database";
import { AppError, ERROR_TYPES } from "@/lib/error";

type CreatePermission = {
  name: string;
  description: string;
  resource: string;
  action: string;
};

export const createPermission = async (input: CreatePermission) => {
  const newPermissionId = Bun.randomUUIDv7();

  try {
    await db
      .insertInto("permissions")
      .values({
        id: newPermissionId,
        ...input,
      })
      .execute();
  } catch (err: any) {
    if (err.code === "ER_DUP_ENTRY") {
      throw new AppError(
        ERROR_TYPES.PERMISSION_ALREADY_EXISTS,
        "A permission with this name already exists",
        409
      );
    }
    throw err;
  }
};
