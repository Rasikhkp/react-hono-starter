import type { Context, Next } from "hono";
import { getCookie } from "hono/cookie";
import { ACCESS_TOKEN_COOKIE } from "@/lib/cookie";
import { verifyAccessToken } from "../lib/jwt";
import { AppError, ERROR_TYPES } from "../lib/error";
import { getSessionUser } from "@/features/auth/services/getSessionUser";
import { assertAccountAllowed } from "@/lib/authUser";

export const authMiddleware = async (c: Context, next: Next) => {
  const token = getCookie(c, ACCESS_TOKEN_COOKIE);

  if (!token) {
    throw new AppError(ERROR_TYPES.UNAUTHORIZED, "Missing access token", 401);
  }

  try {
    const payload = await verifyAccessToken(token);
    const userId = payload.payload.sub;

    if (!userId) {
      throw new AppError(ERROR_TYPES.UNAUTHORIZED, "Invalid access token", 401);
    }

    const authUser = await getSessionUser(userId);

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
      401
    );
  }
};
