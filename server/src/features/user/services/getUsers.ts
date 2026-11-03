import { db } from "@/db/database";
import { buildListQuery, getListSearch, getListSort } from "@/lib/listQuery";
import type { ListQueryParams } from "@/lib/listQueryParams";
import { applyUserFilters } from "../lib/userFilters";

const SEARCH_COLUMNS = ["users.name", "users.email"] as const;
const SORT_COLUMNS: Record<string, string> = {
  name: "users.name",
  email: "users.email",
  createdAt: "users.createdAt",
};
const DEFAULT_SORT = { column: "users.createdAt", order: "desc" as const };

type UserRow = {
  id: string;
  [key: string]: unknown;
};

export const getUsers = async (params: ListQueryParams) => {
  const baseQuery = db.selectFrom("users").select([
    "users.id",
    "users.name",
    "users.email",
    "users.avatar",
    "users.googleSub",
    "users.isActive",
    "users.isEmailVerified",
    "users.createdAt",
    "users.updatedAt",
  ]);

  const sortColumn = params.sort ? SORT_COLUMNS[params.sort] : undefined;
  const sort =
    getListSort(sortColumn, params.order, Object.values(SORT_COLUMNS)) ??
    DEFAULT_SORT;

  const query = applyUserFilters(baseQuery, params.filters ?? {});

  if (!params.page) {
    const users = await query.orderBy(sort.column, sort.order).execute();
    return enrichWithRoles(users);
  }

  const result = await buildListQuery<UserRow>({
    query,
    search: getListSearch(params.search, SEARCH_COLUMNS),
    sort,
    page: params.page,
    pageSize: params.pageSize ?? 10,
  });

  return {
    ...result,
    data: await enrichWithRoles(result.data),
  };
};

const enrichWithRoles = async <T extends UserRow>(users: T[]) => {
  if (users.length === 0) return users;

  const userIds = users.map((user) => user.id);

  const userRoles = await db
    .selectFrom("user_roles")
    .innerJoin("roles", "roles.id", "user_roles.roleId")
    .select(["user_roles.userId", "roles.id", "roles.name"])
    .where("user_roles.userId", "in", userIds)
    .execute();

  const rolesMap = new Map<string, { id: string; name: string }[]>();
  for (const userRole of userRoles) {
    if (!rolesMap.has(userRole.userId)) {
      rolesMap.set(userRole.userId, []);
    }
    rolesMap.get(userRole.userId)?.push({
      id: userRole.id,
      name: userRole.name,
    });
  }

  return users.map((user) => ({
    ...user,
    roles: rolesMap.get(user.id) ?? [],
  }));
};
