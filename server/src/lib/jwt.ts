import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { env } from "../config/env";
import { ACCESS_TOKEN_TTL } from "./authTokens";

const secret = new TextEncoder().encode(env.JWT_SECRET);

export type AccessTokenClaims = JWTPayload & {
  sub: string;
  jti: string;
  iat: number;
};

export async function signAccessToken(payload: { sub: string }) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setJti(Bun.randomUUIDv7())
    .setExpirationTime(ACCESS_TOKEN_TTL)
    .sign(secret);
}

export async function verifyAccessToken(token: string) {
  return await jwtVerify(token, secret);
}

export function readAccessTokenClaims(
  payload: JWTPayload,
): AccessTokenClaims | null {
  if (
    typeof payload.sub !== "string" ||
    payload.sub.length === 0 ||
    typeof payload.jti !== "string" ||
    payload.jti.length === 0 ||
    typeof payload.iat !== "number"
  ) {
    return null;
  }

  return payload as AccessTokenClaims;
}
