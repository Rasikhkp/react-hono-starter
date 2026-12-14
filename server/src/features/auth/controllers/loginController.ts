import type { Context } from "hono";
import { setAuthCookies } from "@/lib/cookie";
import { AppError, ERROR_TYPES } from "@/lib/error";
import { normalizeEmail } from "@/lib/email";
import {
  LOGIN_EMAIL_LIMIT,
  LOGIN_IP_LIMIT,
  assertNotRateLimited,
  getClientIp,
  incrementRateLimit,
  loginEmailBucket,
  loginIpBucket,
  resetRateLimit,
} from "@/lib/rateLimit";
import { validateData } from "@/lib/validateData";
import { signInSchema } from "../schemas/signInSchema";
import { login } from "../services/login";

export const loginController = async (c: Context) => {
  const body = await c.req.json<unknown>();
  const validated = validateData(body, signInSchema);
  const email = normalizeEmail(validated.email);
  const ip = getClientIp(c.req.raw.headers);
  const emailBucket = await loginEmailBucket(email);
  const ipBucket = loginIpBucket(ip);

  await assertNotRateLimited(emailBucket, LOGIN_EMAIL_LIMIT);
  await assertNotRateLimited(ipBucket, LOGIN_IP_LIMIT);

  try {
    const result = await login({
      email,
      password: validated.password,
    });

    await resetRateLimit(emailBucket);
    setAuthCookies(c, result);

    return c.json({ data: result.user });
  } catch (error) {
    if (
      error instanceof AppError &&
      error.code === ERROR_TYPES.UNAUTHORIZED
    ) {
      await incrementRateLimit(emailBucket);
      await incrementRateLimit(ipBucket);
    }

    throw error;
  }
};
