import type { Context } from "hono";
import { getCookie } from "hono/cookie";
import { AppError, ERROR_TYPES } from "@/lib/error";
import { REFRESH_TOKEN_COOKIE, setAuthCookies } from "@/lib/cookie";
import {
  REFRESH_IP_LIMIT,
  consumeRateLimit,
  getClientIp,
  refreshIpBucket,
} from "@/lib/rateLimit";
import { refresh } from "../services/refresh";

export const refreshController = async (c: Context) => {
  await consumeRateLimit(refreshIpBucket(getClientIp(c.req.raw.headers)), REFRESH_IP_LIMIT);

  const refreshToken = getCookie(c, REFRESH_TOKEN_COOKIE);

  if (!refreshToken) {
    throw new AppError(
      ERROR_TYPES.VALIDATION_ERROR,
      "Refresh token is required",
      400,
    );
  }

  const tokens = await refresh(refreshToken);
  setAuthCookies(c, tokens);

  return c.json({ data: null });
};
