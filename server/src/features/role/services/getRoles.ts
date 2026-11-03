import { db } from "@/db/database";

export const getRoles = async () => {
  const roles = await db
    .selectFrom("roles")
    .selectAll()
    .orderBy("name", "asc")
    .execute();

  const rolePermissions = await db
    .selectFrom("role_permissions")
    .innerJoin("permissions", "permissions.id", "role_permissions.permissionId")
    .select([
      "role_permissions.roleId",
      "permissions.id as permissionId",
      "permissions.name as permissionName",
      "permissions.resource as permissionResource",
      "permissions.action as permissionAction",
      "permissions.description as permissionDescription",
    ])
    .execute();

  const rolePermissionsMap = new Map<
    string,
    {
      id: string;
      name: string;
      resource: string;
      action: string;
      description: string | null;
    }[]
  >();

  for (const rolePermission of rolePermissions) {
    const permissions = rolePermissionsMap.get(rolePermission.roleId) ?? [];

    permissions.push({
      id: rolePermission.permissionId,
      name: rolePermission.permissionName,
      resource: rolePermission.permissionResource,
      action: rolePermission.permissionAction,
      description: rolePermission.permissionDescription,
    });

    rolePermissionsMap.set(rolePermission.roleId, permissions);
  }

  const roleMemberCounts = await db
    .selectFrom("user_roles")
    .select(["roleId", db.fn.count("userId").as("memberCount")])
    .groupBy("roleId")
    .execute();

  const memberCountMap = new Map<string, number>();

  for (const row of roleMemberCounts) {
    memberCountMap.set(row.roleId, Number(row.memberCount));
  }

  return roles.map((role) => ({
    ...role,
    memberCount: memberCountMap.get(role.id) ?? 0,
    permissions: rolePermissionsMap.get(role.id) ?? [],
  }));
};
