import arkenv from "@arkenv/core";

export const env = arkenv({
  VITE_BACKEND_URL: "string.url",
  VITE_GOOGLE_CLIENT_ID: "string?",
  VITE_ZITADEL_CLIENT_ID: "string?",
});
