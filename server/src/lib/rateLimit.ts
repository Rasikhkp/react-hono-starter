import { db } from "@/db/database";
import { ACCESS_TOKEN_MAX_AGE_SECONDS } from "./authTokens";
import { AppError, ERROR_TYPES } from "./error";
import { hashToken } from "./hash";

const WINDOW_MS = ACCESS_TOKEN_MAX_AGE_SECONDS * 1000;

export const LOGIN_EMAIL_LIMIT = 5;
export const LOGIN_IP_LIMIT = 20;
export const REFRESH_IP_LIMIT = 30;

export async function hashRateLimitKey(value: string) {
  const hash = await hashToken(value);
  return hash.slice(0, 32);
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first.slice(0, 64);
    }
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp.slice(0, 64);
  }

  return "unknown";
}

async function readBucket(bucket: string) {
  return db
    .selectFrom("auth_rate_limits")
    .selectAll()
    .where("bucket", "=", bucket)
    .executeTakeFirst();
}

function windowElapsed(windowStartedAt: Date, now: Date) {
  return now.getTime() - new Date(windowStartedAt).getTime() >= WINDOW_MS;
}

export async function assertNotRateLimited(bucket: string, max: number) {
  const now = new Date();
  const row = await readBucket(bucket);

  if (!row || windowElapsed(row.windowStartedAt, now)) {
    return;
  }

  if (row.count >= max) {
    throw new AppError(
      ERROR_TYPES.RATE_LIMITED,
      "Too many attempts. Try again later.",
      429,
    );
  }
}

export async function incrementRateLimit(bucket: string) {
  const now = new Date();
  const row = await readBucket(bucket);

  if (!row || windowElapsed(row.windowStartedAt, now)) {
    await db
      .insertInto("auth_rate_limits")
      .values({
        bucket,
        windowStartedAt: now,
        count: 1,
      })
      .onDuplicateKeyUpdate({
        windowStartedAt: now,
        count: 1,
      })
      .execute();
    return;
  }

  await db
    .updateTable("auth_rate_limits")
    .set({ count: row.count + 1 })
    .where("bucket", "=", bucket)
    .execute();
}

export async function consumeRateLimit(bucket: string, max: number) {
  await assertNotRateLimited(bucket, max);
  await incrementRateLimit(bucket);

  const row = await readBucket(bucket);
  if (row && !windowElapsed(row.windowStartedAt, new Date()) && row.count > max) {
    throw new AppError(
      ERROR_TYPES.RATE_LIMITED,
      "Too many attempts. Try again later.",
      429,
    );
  }
}

export async function resetRateLimit(bucket: string) {
  await db
    .deleteFrom("auth_rate_limits")
    .where("bucket", "=", bucket)
    .execute();
}

export async function loginEmailBucket(email: string) {
  return `login:email:${await hashRateLimitKey(email)}`;
}

export function loginIpBucket(ip: string) {
  return `login:ip:${ip}`;
}

export function refreshIpBucket(ip: string) {
  return `refresh:ip:${ip}`;
}
