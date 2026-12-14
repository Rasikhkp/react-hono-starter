import { redis } from "bun";
import * as client from "openid-client";
import { env } from "@/config/env";
import { AppError, ERROR_TYPES } from "@/lib/error";

export const getZitadelAuthUrl = async () => {
  if (
    !env.ZITADEL_URL ||
    !env.ZITADEL_CLIENT_ID ||
    !env.ZITADEL_REDIRECT_URI
  ) {
    throw new AppError(
      ERROR_TYPES.VALIDATION_ERROR,
      "Zitadel sign-in is not configured on this server",
      503,
    );
  }

  const authUrl = new URL(env.ZITADEL_URL);
  const clientId = env.ZITADEL_CLIENT_ID;
  const redirect_uri = env.ZITADEL_REDIRECT_URI;
  const scope = "openid profile email"
  const code_verifier = client.randomPKCECodeVerifier()
  const code_challenge = await client.calculatePKCECodeChallenge(code_verifier)
  const code_challenge_method = 'S256'
  const state = client.randomState()

  const config = await client.discovery(
    authUrl,
    clientId,
    undefined,
    undefined,
    {
      execute: [client.allowInsecureRequests]
    }
  )

  const parameters = {
    redirect_uri,
    scope,
    code_challenge,
    code_challenge_method,
    state,
  }

  // if (!config.serverMetadata().supportsPKCE()) {
  //   parameters.state = client.randomState()
  //   parameters.nonche = client.randomNonce()
  // }

  const redirectTo = client.buildAuthorizationUrl(config, parameters)

  await redis.setex(`oauth:${parameters.state}:code_verifier`, 10 * 60, code_verifier)

  // return c.json({ parameters })
  return redirectTo
}
