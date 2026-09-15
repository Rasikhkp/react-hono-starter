import { Context } from "hono";
import { deleteCookie, getCookie } from "hono/cookie";
import {
  ACCESS_TOKEN_COOKIE,
  cookieOptions,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/cookie";
import { logout } from "../services/logout";

export const logoutController = async (c: Context) => {
  const refreshToken = getCookie(c, REFRESH_TOKEN_COOKIE);

  if (refreshToken) {
    await logout(refreshToken)
  }

  deleteCookie(c, ACCESS_TOKEN_COOKIE, cookieOptions)
  deleteCookie(c, REFRESH_TOKEN_COOKIE, cookieOptions)

  return c.json({ data: null })
}


