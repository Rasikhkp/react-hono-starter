import ky from "ky";
import { env } from "@/env";
import { authAtom } from "@/shared/atoms/authAtom";
import { store } from "@/shared/lib/store";
import { safeFetch } from "./safeFetch";

let refreshPromise: Promise<boolean> | null = null;

function shouldAttemptRefresh(
  url: string,
  errorType: string,
  retryCount: number,
) {
  if (retryCount !== 0) {
    return false;
  }

  if (errorType !== "UNAUTHORIZED") {
    return false;
  }

  return !url.includes("/auth/login") && !url.includes("/auth/refresh");
}

async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = safeFetch(
      ky
        .post(`${env.VITE_BACKEND_URL}/api/auth/refresh`, {
          credentials: "include",
        })
        .json(),
    )
      .then(({ error }) => !error)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function clearSessionAndRedirect() {
  store.set(authAtom, null);

  if (!window.location.pathname.startsWith("/sign-in")) {
    window.location.replace("/sign-in");
  }
}

export const api = ky.create({
  baseUrl: `${env.VITE_BACKEND_URL}/api/`,
  hooks: {
    afterResponse: [
      async ({ response, retryCount, request }) => {
        const data = await response.json<{
          data: unknown | null;
          error: { type: string; message: string } | null;
        }>();

        if (
          !data.error ||
          data.data ||
          !shouldAttemptRefresh(request.url, data.error.type, retryCount)
        ) {
          return;
        }

        const refreshed = await refreshSession();

        if (refreshed) {
          return ky.retry({
            request,
          });
        }

        clearSessionAndRedirect();
      },
    ],
  },
});
