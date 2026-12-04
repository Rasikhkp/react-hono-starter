import { add } from "date-fns";
import { db } from "@/db/database";
import { REFRESH_TOKEN_TTL_DAYS } from "@/lib/authTokens";
import { AppError, ERROR_TYPES } from "@/lib/error";
import { hashToken } from "@/lib/hash";
import { signAccessToken } from "@/lib/jwt";
import { getSessionUser } from "./getSessionUser";

export async function createAuthSession(userId: string) {
  const user = await getSessionUser(userId);

  if (!user) {
    throw new AppError(ERROR_TYPES.NOT_FOUND, "User not found", 404);
  }

  const accessToken = await signAccessToken({
    sub: user.id,
  });

  const refreshToken = Bun.randomUUIDv7();
  const tokenHash = await hashToken(refreshToken);

  await db
    .insertInto("refresh_tokens")
    .values({
      id: Bun.randomUUIDv7(),
      userId: user.id,
      tokenHash,
      expiresAt: add(new Date(), { days: REFRESH_TOKEN_TTL_DAYS }),
    })
    .execute();

  return {
    accessToken,
    refreshToken,
    user,
  };
}
