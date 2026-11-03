import arkenv from "@arkenv/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { type } from "arkenv";
import { defineConfig, loadEnv } from "vite";

export const Env = type({
  VITE_BACKEND_URL: "string.url",
  VITE_GOOGLE_CLIENT_ID: "string?",
  VITE_ZITADEL_CLIENT_ID: "string?",
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    server: {
      port: Number(env.PORT) || 3000,
    },
    resolve: { tsconfigPaths: true },
    plugins: [
      devtools(),
      tailwindcss(),
      tanstackRouter({ target: "react", autoCodeSplitting: true }),
      viteReact(),
      arkenv(Env),
    ],
  };
});
