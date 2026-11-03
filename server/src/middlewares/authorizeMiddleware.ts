import type { Context, Next } from "hono";
import { AppError, ERROR_TYPES } from "../lib/error";

export const authorize = (...requiredPermissions: string[]) => {
  return async (c: Context, next: Next) => {
    const user = c.get("user");

    if (!user) {
      throw new AppError(
        ERROR_TYPES.UNAUTHORIZED,
        "Authentication required",
        401
      );
    }

    const userPermissions = new Set<string>(user.permissions ?? []);

    const hasPermission = requiredPermissions.some((permission) =>
      userPermissions.has(permission)
    );

    if (!hasPermission) {
      throw new AppError(
        ERROR_TYPES.FORBIDDEN,
        "You do not have permission to perform this action",
        403
      );
    }

    await next();
  };
};
