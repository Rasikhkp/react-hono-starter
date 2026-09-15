import { Context } from "hono";
import { AppError, ERROR_TYPES } from "@/lib/error";
import { getCookie, setCookie } from "hono/cookie";
import {
  ACCESS_TOKEN_COOKIE,
  cookieOptions,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/cookie";
import { refresh } from "../services/refresh";

export const refreshController = async (c: Context) => {
  const refreshToken = getCookie(c, REFRESH_TOKEN_COOKIE)

  if (!refreshToken) {
    throw new AppError(ERROR_TYPES.VALIDATION_ERROR, "Refresh token is required", 400)
  }

  const tokens = await refresh(refreshToken);

  setCookie(c, ACCESS_TOKEN_COOKIE, tokens.accessToken, cookieOptions)
  setCookie(c, REFRESH_TOKEN_COOKIE, tokens.refreshToken, cookieOptions)

  return c.json({ data: null })
}
