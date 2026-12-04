import { ContentfulStatusCode } from "hono/utils/http-status";

export const ERROR_TYPES = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  CONFLICT: "CONFLICT",
  ACCOUNT_INACTIVE: "ACCOUNT_INACTIVE",
  ROLE_HAS_USERS: "ROLE_HAS_USERS",
  PERMISSION_ASSIGNED_TO_ROLE: "PERMISSION_ASSIGNED_TO_ROLE",
  ROLE_ALREADY_EXISTS: "ROLE_ALREADY_EXISTS",
  PERMISSION_ALREADY_EXISTS: "PERMISSION_ALREADY_EXISTS",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  RATE_LIMITED: "RATE_LIMITED",
} as const;

export type ErrorType = (typeof ERROR_TYPES)[keyof typeof ERROR_TYPES];

export class AppError extends Error {
  code: ErrorType;
  status: ContentfulStatusCode;

  constructor(
    code: ErrorType,
    message: string,
    status: ContentfulStatusCode = 400
  ) {
    super(message);
    this.code = code;
    this.status = status;
  }
}
