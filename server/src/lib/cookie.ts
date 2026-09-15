import { CookieOptions } from "hono/utils/cookie";
import { env } from "../config/env";

const isProd = env.ENV === "production";
const prefix = env.COOKIE_PREFIX;

export const ACCESS_TOKEN_COOKIE = `${prefix}access_token`;
export const REFRESH_TOKEN_COOKIE = `${prefix}refresh_token`;

export const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "Lax" : "Lax",
  path: "/",
};
