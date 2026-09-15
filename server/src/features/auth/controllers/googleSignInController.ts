import type { Context } from "hono";
import { setCookie } from "hono/cookie";
import {
  ACCESS_TOKEN_COOKIE,
  cookieOptions,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/cookie";
import { validateData } from "@/lib/validateData";
import { googleSignInSchema } from "../schemas/googleSignInSchema";
import { signInWithGoogle } from "../services/googleSignIn";

export const googleSignInController = async (c: Context) => {
  const body = await c.req.json();
  const validated = validateData(body, googleSignInSchema);

  const result = await signInWithGoogle(validated.code);

  setCookie(c, ACCESS_TOKEN_COOKIE, result.accessToken, cookieOptions);
  setCookie(c, REFRESH_TOKEN_COOKIE, result.refreshToken, cookieOptions);

  return c.json({ data: result.user });
};
