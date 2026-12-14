import type { Context } from "hono";
import { setAuthCookies } from "@/lib/cookie";
import { validateData } from "@/lib/validateData";
import { googleSignInSchema } from "../schemas/googleSignInSchema";
import { signInWithGoogle } from "../services/googleSignIn";

export const googleSignInController = async (c: Context) => {
  const body = await c.req.json<unknown>();
  const validated = validateData(body, googleSignInSchema);

  const result = await signInWithGoogle(validated.code);

  setAuthCookies(c, result);

  return c.json({ data: result.user });
};
