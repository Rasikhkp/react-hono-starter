import { db } from "@/db/database";
import { resolvePermissions } from "@/lib/permissions";

export const getRoles = async () => {
  const roles = await db
    .selectFrom("roles")
    .selectAll()
    .orderBy("name", "asc")
    .execute();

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
    permissions: resolvePermissions(role.permissions),
  }));
};
