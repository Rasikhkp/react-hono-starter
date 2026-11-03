import { sql } from "kysely";
import { AppError, ERROR_TYPES } from "./error";

export type AuthUserRole = {
  id: string;
  name: string;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  isActive: number | null;
  isEmailVerified: number | null;
  googleSub: string | null;
  hasPassword: boolean;
  avatar: string | null;
  roles: AuthUserRole[];
  permissions: string[];
};

/** Safe session user fields (omit password hash). Include `hasPassword` via SQL. */
export const authUserFields = [
  "id",
  "name",
  "email",
  "isActive",
  "isEmailVerified",
  "googleSub",
  "avatar",
  sql<number>`IF(password IS NULL, 0, 1)`.as("hasPassword"),
] as const;

/** A session is only valid for active users. */
export function assertAccountAllowed(user: Pick<AuthUser, "isActive">) {
  if (!user.isActive) {
    throw new AppError(
      ERROR_TYPES.ACCOUNT_INACTIVE,
      "Your account is inactive",
      401
    );
  }
}
