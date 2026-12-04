import { db } from "@/db/database";
import { normalizeEmail } from "@/lib/email";
import { AppError, ERROR_TYPES } from "@/lib/error";
import { hashPassword } from "@/lib/password";

type CreateUser = {
  name: string;
  email: string;
  password: string;
  isActive?: boolean;
  isEmailVerified?: boolean;
  roleIds?: string[];
}

export const createUser = async (input: CreateUser) => {
  const newUserId = Bun.randomUUIDv7();

  const hashedPassword = await hashPassword(input.password);

  try {
    await db
      .insertInto('users')
      .values({
        id: newUserId,
        name: input.name,
        email: normalizeEmail(input.email),
        isEmailVerified: input.isEmailVerified ? 1 : 0,
        isActive: input.isActive ? 1 : 0,
        password: hashedPassword
      })
      .execute()
  } catch (err: any) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new AppError(
        ERROR_TYPES.CONFLICT,
        "A user with this email already exists",
        409
      )
    }
    throw err
  }

  if (input.roleIds && input.roleIds.length > 0) {
    await db
      .insertInto('user_roles')
      .values(input.roleIds.map(roleId => ({
        userId: newUserId,
        roleId,
      })))
      .execute()
  }
}
