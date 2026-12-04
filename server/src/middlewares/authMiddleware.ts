import type { Context, Next } from "hono";
import { getCookie } from "hono/cookie";
import { getSessionUser } from "@/features/auth/services/getSessionUser";
import { ACCESS_TOKEN_COOKIE } from "@/lib/cookie";
import { assertAccountAllowed } from "@/lib/authUser";
import { AppError, ERROR_TYPES } from "@/lib/error";
import { readAccessTokenClaims, verifyAccessToken } from "@/lib/jwt";
import { assertAccessTokenNotDenied } from "@/lib/jwtDenylist";

export const authMiddleware = async (c: Context, next: Next) => {
  const token = getCookie(c, ACCESS_TOKEN_COOKIE);

  if (!token) {
    throw new AppError(ERROR_TYPES.UNAUTHORIZED, "Missing access token", 401);
  }

  try {
    const verified = await verifyAccessToken(token);
    const claims = readAccessTokenClaims(verified.payload);

    if (!claims) {
      throw new AppError(ERROR_TYPES.UNAUTHORIZED, "Invalid access token", 401);
    }

    await assertAccessTokenNotDenied({
      jti: claims.jti,
      sub: claims.sub,
      iat: claims.iat,
    });

    const authUser = await getSessionUser(claims.sub);

    if (!authUser) {
      throw new AppError(ERROR_TYPES.UNAUTHORIZED, "User not found", 401);
    }

    assertAccountAllowed(authUser);

    c.set("user", authUser);

    await next();
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }

    throw new AppError(
      ERROR_TYPES.UNAUTHORIZED,
      "Invalid or expired access token",
      401,
    );
  }
};
