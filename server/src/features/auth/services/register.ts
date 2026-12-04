import { db } from "@/db/database";
import { normalizeEmail } from "@/lib/email";
import { hashPassword } from "@/lib/password";
import { AppError, ERROR_TYPES } from "@/lib/error";
import { createAuthSession } from "./createAuthSession";

export const register = async (input: {
  email: string;
  password: string;
  name: string;
}) => {
  const hashedPassword = await hashPassword(input.password);
  const newUserId = Bun.randomUUIDv7();

  try {
    await db
      .insertInto("users")
      .values({
        id: newUserId,
        email: normalizeEmail(input.email),
        name: input.name,
        password: hashedPassword,
      })
      .execute();
  } catch (err: any) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new AppError(
        ERROR_TYPES.CONFLICT,
        "Email already registered",
        409
      );
    }
    throw err;
  }

  return createAuthSession(newUserId);
};
