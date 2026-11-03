export interface PredefinedPermission {
  name: string;
  description: string;
  resource: string;
  action: string;
}

export const PREDEFINED_PERMISSIONS: PredefinedPermission[] = [
  {
    name: "users:read",
    description:
      "View a paginated list of all users, including their profile details, assigned roles, account status, and activity state",
    resource: "users",
    action: "read",
  },
  {
    name: "users:create",
    description:
      "Create new user accounts with name, email, password, and assign an initial role",
    resource: "users",
    action: "create",
  },
  {
    name: "users:update",
    description:
      "Edit existing user profiles including name, email, account status, role assignment, and avatar",
    resource: "users",
    action: "update",
  },
  {
    name: "users:delete",
    description:
      "Permanently delete user accounts and their associated records from the system",
    resource: "users",
    action: "delete",
  },
  {
    name: "roles:read",
    description:
      "View the complete list of roles along with their descriptions and associated permissions",
    resource: "roles",
    action: "read",
  },
  {
    name: "roles:create",
    description:
      "Create new roles with a custom name, description, and a chosen set of permissions",
    resource: "roles",
    action: "create",
  },
  {
    name: "roles:update",
    description:
      "Modify existing role details including name, description, and permission assignments",
    resource: "roles",
    action: "update",
  },
  {
    name: "roles:delete",
    description:
      "Remove roles from the system, which will affect all users currently assigned to them",
    resource: "roles",
    action: "delete",
  },
  {
    name: "permissions:read",
    description:
      "View the complete list of all permissions available in the system, grouped by resource",
    resource: "permissions",
    action: "read",
  },
  {
    name: "permissions:create",
    description:
      "Create new permissions to define additional access control rules for any resource",
    resource: "permissions",
    action: "create",
  },
  {
    name: "permissions:update",
    description:
      "Edit existing permission names, descriptions, or the resource they apply to",
    resource: "permissions",
    action: "update",
  },
  {
    name: "permissions:delete",
    description:
      "Permanently remove permissions from the system, revoking that access from all roles that include it",
    resource: "permissions",
    action: "delete",
  },
];
