import type { Context } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";
import type { CookieOptions } from "hono/utils/cookie";
import { env } from "../config/env";
import {
  ACCESS_TOKEN_MAX_AGE_SECONDS,
  REFRESH_COOKIE_PATH,
  REFRESH_TOKEN_MAX_AGE_SECONDS,
} from "./authTokens";

const isProd = env.ENV === "production";
const prefix = env.COOKIE_PREFIX;

export const ACCESS_TOKEN_COOKIE = `${prefix}access_token`;
export const REFRESH_TOKEN_COOKIE = `${prefix}refresh_token`;

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: "Lax",
};

export const accessCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: "/",
  maxAge: ACCESS_TOKEN_MAX_AGE_SECONDS,
};

export const refreshCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: REFRESH_COOKIE_PATH,
  maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS,
};

/** Pre-hardening refresh cookies were set with path `/`. Clear them so both are not sent. */
const legacyRefreshCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: "/",
};

export function setAuthCookies(
  c: Context,
  tokens: { accessToken: string; refreshToken: string },
) {
  deleteCookie(c, REFRESH_TOKEN_COOKIE, legacyRefreshCookieOptions);
  setCookie(c, ACCESS_TOKEN_COOKIE, tokens.accessToken, accessCookieOptions);
  setCookie(c, REFRESH_TOKEN_COOKIE, tokens.refreshToken, refreshCookieOptions);
}

export function clearAuthCookies(c: Context) {
  deleteCookie(c, ACCESS_TOKEN_COOKIE, accessCookieOptions);
  deleteCookie(c, REFRESH_TOKEN_COOKIE, refreshCookieOptions);
  deleteCookie(c, REFRESH_TOKEN_COOKIE, legacyRefreshCookieOptions);
}
