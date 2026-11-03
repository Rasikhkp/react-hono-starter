export interface PredefinedPermission {
  name: string;
  resource: string;
  action: string;
}

export const PREDEFINED_PERMISSIONS: PredefinedPermission[] = [
  {
    name: "users:read",
    resource: "users",
    action: "read",
  },
  {
    name: "users:create",
    resource: "users",
    action: "create",
  },
  {
    name: "users:update",
    resource: "users",
    action: "update",
  },
  {
    name: "users:delete",
    resource: "users",
    action: "delete",
  },
  {
    name: "roles:read",
    resource: "roles",
    action: "read",
  },
  {
    name: "roles:create",
    resource: "roles",
    action: "create",
  },
  {
    name: "roles:update",
    resource: "roles",
    action: "update",
  },
  {
    name: "roles:delete",
    resource: "roles",
    action: "delete",
  },
  {
    name: "permissions:read",
    resource: "permissions",
    action: "read",
  },
  {
    name: "permissions:create",
    resource: "permissions",
    action: "create",
  },
  {
    name: "permissions:update",
    resource: "permissions",
    action: "update",
  },
  {
    name: "permissions:delete",
    resource: "permissions",
    action: "delete",
  },
];
