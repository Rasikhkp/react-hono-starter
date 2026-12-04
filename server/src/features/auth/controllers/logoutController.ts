import type { Context } from "hono";
import { getCookie } from "hono/cookie";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  clearAuthCookies,
} from "@/lib/cookie";
import { denylistAccessToken } from "@/lib/jwtDenylist";
import { readAccessTokenClaims, verifyAccessToken } from "@/lib/jwt";
import { logout } from "../services/logout";

export const logoutController = async (c: Context) => {
  const accessToken = getCookie(c, ACCESS_TOKEN_COOKIE);
  const refreshToken = getCookie(c, REFRESH_TOKEN_COOKIE);

  if (accessToken) {
    try {
      const verified = await verifyAccessToken(accessToken);
      const claims = readAccessTokenClaims(verified.payload);

      if (claims) {
        await denylistAccessToken({
          jti: claims.jti,
          userId: claims.sub,
          expiresAt: claims.exp ? new Date(claims.exp * 1000) : undefined,
        });
      }
    } catch {
      // Access token may already be expired; still clear cookies and refresh.
    }
  }

  if (refreshToken) {
    await logout(refreshToken);
  }

  clearAuthCookies(c);

  return c.json({ data: null });
};
