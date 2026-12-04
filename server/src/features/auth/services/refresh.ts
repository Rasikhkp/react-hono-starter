import { add } from "date-fns";
import { db } from "@/db/database";
import { REFRESH_TOKEN_TTL_DAYS } from "@/lib/authTokens";
import { assertAccountAllowed } from "@/lib/authUser";
import { AppError, ERROR_TYPES } from "@/lib/error";
import { hashToken } from "@/lib/hash";
import { signAccessToken } from "@/lib/jwt";

export const refresh = async (refreshToken: string) => {
  const tokenHash = await hashToken(refreshToken);

  return db.transaction().execute(async (trx) => {
    const token = await trx
      .selectFrom("refresh_tokens")
      .selectAll()
      .where("tokenHash", "=", tokenHash)
      .forUpdate()
      .executeTakeFirst();

    if (!token || token.isRevoked) {
      throw new AppError(
        ERROR_TYPES.UNAUTHORIZED,
        "Invalid refresh token",
        401,
      );
    }

    if (new Date(token.expiresAt) < new Date()) {
      throw new AppError(
        ERROR_TYPES.UNAUTHORIZED,
        "Refresh token expired",
        401,
      );
    }

    const user = await trx
      .selectFrom("users")
      .select(["id", "isActive"])
      .where("id", "=", token.userId)
      .executeTakeFirst();

    if (!user) {
      throw new AppError(
        ERROR_TYPES.UNAUTHORIZED,
        "Invalid refresh token",
        401,
      );
    }

    assertAccountAllowed(user);

    await trx
      .updateTable("refresh_tokens")
      .set({ isRevoked: 1 })
      .where("id", "=", token.id)
      .execute();

    const newAccessToken = await signAccessToken({
      sub: token.userId,
    });

    const newRefreshToken = Bun.randomUUIDv7();
    const refreshTokenHash = await hashToken(newRefreshToken);

    await trx
      .insertInto("refresh_tokens")
      .values({
        id: Bun.randomUUIDv7(),
        userId: token.userId,
        tokenHash: refreshTokenHash,
        expiresAt: add(new Date(), { days: REFRESH_TOKEN_TTL_DAYS }),
      })
      .execute();

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  });
};
