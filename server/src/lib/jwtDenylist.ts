import { addSeconds } from "date-fns";
import { db } from "@/db/database";
import { ACCESS_TOKEN_MAX_AGE_SECONDS } from "./authTokens";
import { AppError, ERROR_TYPES } from "./error";

async function deleteExpiredDenylistRows() {
  await db
    .deleteFrom("jwt_denylist")
    .where("expiresAt", "<", new Date())
    .execute();
}

export async function denylistAccessToken(input: {
  jti: string;
  userId: string;
  expiresAt?: Date;
}) {
  await deleteExpiredDenylistRows();

  await db
    .insertInto("jwt_denylist")
    .values({
      id: Bun.randomUUIDv7(),
      jti: input.jti,
      userId: input.userId,
      revokedBefore: null,
      expiresAt:
        input.expiresAt ?? addSeconds(new Date(), ACCESS_TOKEN_MAX_AGE_SECONDS),
    })
    .ignore()
    .execute();
}

export async function denylistAccessTokensForUser(userId: string) {
  await deleteExpiredDenylistRows();

  const now = new Date();

  await db
    .insertInto("jwt_denylist")
    .values({
      id: Bun.randomUUIDv7(),
      jti: null,
      userId,
      revokedBefore: now,
      expiresAt: addSeconds(now, ACCESS_TOKEN_MAX_AGE_SECONDS),
    })
    .execute();
}

export async function assertAccessTokenNotDenied(input: {
  jti: string;
  sub: string;
  iat: number;
}) {
  const now = new Date();
  // iat is second-precision. Reject tokens issued before the revoke second so a
  // freshly signed session after password change is not immediately denied.
  const issuedBefore = new Date((input.iat + 1) * 1000);

  const denied = await db
    .selectFrom("jwt_denylist")
    .select("id")
    .where("expiresAt", ">", now)
    .where((eb) =>
      eb.or([
        eb("jti", "=", input.jti),
        eb.and([
          eb("userId", "=", input.sub),
          eb("revokedBefore", "is not", null),
          eb("revokedBefore", ">=", issuedBefore),
        ]),
      ]),
    )
    .executeTakeFirst();

  if (denied) {
    throw new AppError(
      ERROR_TYPES.UNAUTHORIZED,
      "Invalid or expired access token",
      401,
    );
  }
}
