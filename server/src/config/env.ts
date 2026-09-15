import arkenv from 'arkenv';

export const env = arkenv({
  JWT_SECRET: "string",
  DATABASE_URL: "string",
  DATABASE_HOST: "string",
  DATABASE_USER: "string",
  DATABASE_PASSWORD: "string",
  DATABASE_NAME: "string",
  DATABASE_PORT: "number",
  ENV: "string",
  PORT: "number",
  CORS_ORIGIN: "string",
  COOKIE_PREFIX: "string = ''",
  GOOGLE_CLIENT_ID: "string",
  GOOGLE_CLIENT_SECRET: "string",
  GOOGLE_REDIRECT_URI: "string",
  ZITADEL_CLIENT_ID: "string",
  ZITADEL_REDIRECT_URI: "string",
  ZITADEL_URL: "string",
});
