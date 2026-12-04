import { AppError, ERROR_TYPES } from "@/lib/error";

export interface PermissionDefinition {
  name: string;
  resource: string;
  action: string;
  description: string;
}

export const PERMISSIONS: PermissionDefinition[] = [
  {
    name: "users:read",
    resource: "users",
    action: "read",
    description: "View users.",
  },
  {
    name: "users:create",
    resource: "users",
    action: "create",
    description: "Create users.",
  },
  {
    name: "users:update",
    resource: "users",
    action: "update",
    description: "Edit users.",
  },
  {
    name: "users:delete",
    resource: "users",
    action: "delete",
    description: "Remove users.",
  },
  {
    name: "roles:read",
    resource: "roles",
    action: "read",
    description: "View roles.",
  },
  {
    name: "roles:create",
    resource: "roles",
    action: "create",
    description: "Create roles.",
  },
  {
    name: "roles:update",
    resource: "roles",
    action: "update",
    description: "Edit roles and their permissions.",
  },
  {
    name: "roles:delete",
    resource: "roles",
    action: "delete",
    description: "Remove roles.",
  },
];

const permissionByName = new Map(
  PERMISSIONS.map((permission) => [permission.name, permission])
);

export function assertPermissionNames(names: string[]): string[] {
  const unique: string[] = [];

  for (const name of names) {
    if (!permissionByName.has(name)) {
      throw new AppError(
        ERROR_TYPES.VALIDATION_ERROR,
        `Unknown permission: ${name}`,
        400
      );
    }

    if (!unique.includes(name)) {
      unique.push(name);
    }
  }

  return unique;
}

export function toPermissionJson(names: string[]): string {
  return JSON.stringify(assertPermissionNames(names));
}

export function readPermissionNames(value: unknown): string[] {
  const raw = typeof value === "string" ? parseJson(value) : value;
  if (!Array.isArray(raw)) return [];

  const names: string[] = [];

  for (const item of raw) {
    if (
      typeof item === "string" &&
      permissionByName.has(item) &&
      !names.includes(item)
    ) {
      names.push(item);
    }
  }

  return names;
}

export function resolvePermissions(value: unknown): PermissionDefinition[] {
  return readPermissionNames(value).flatMap((name) => {
    const permission = permissionByName.get(name);
    return permission ? [permission] : [];
  });
}

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}
