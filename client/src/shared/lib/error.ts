import { isHTTPError, isNetworkError } from "ky";
import type { SafeError } from "./safeFetch";

const ERROR_MESSAGES: Record<string, string> = {
  RATE_LIMITED: "Too many attempts. Try again later.",
};

export function parseSafeError(error: unknown): SafeError {
  if (isHTTPError(error)) {
    const httpError = error as typeof error & {
      data: {
        error: SafeError;
      };
    };

    return {
      type: httpError.data.error.type,
      message: httpError.data.error.message,
    };
  }

  if (isNetworkError(error)) {
    return {
      type: "NETWORK_ERROR",
      message: "Network error",
    };
  }

  return {
    type: "UNKNOWN_ERROR",
    message: "Something went wrong",
  };
}

export function getDisplayErrorMessage(
  error: SafeError,
  fallback = "Something went wrong",
): string {
  const mapped = ERROR_MESSAGES[error.type];
  if (mapped) {
    return mapped;
  }

  if (error.message.trim()) {
    return error.message;
  }

  return fallback;
}
