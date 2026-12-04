export function safeInternalRedirect(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length === 0) {
    return undefined;
  }

  if (!value.startsWith("/") || value.startsWith("//")) {
    return undefined;
  }

  if (value === "/sign-in" || value.startsWith("/sign-in?")) {
    return undefined;
  }

  return value;
}
