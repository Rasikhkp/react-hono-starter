import type { Context } from "hono";
import { setAuthCookies } from "@/lib/cookie";
import { validateData } from "@/lib/validateData";
import { signUpSchema } from "../schemas/signUpSchema";
import { register } from "../services/register";

export const registerController = async (c: Context) => {
  const body = await c.req.json<unknown>();
  const validated = validateData(body, signUpSchema);

  const data = await register(validated);

  setAuthCookies(c, data);

  return c.json({ data: data.user });
};
