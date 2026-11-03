import { toInstantRange, toValues } from "@/lib/listQuery";

const NUMERIC_COLUMNS: Record<string, string> = {
  isActive: "users.isActive",
  isEmailVerified: "users.isEmailVerified",
};

const INSTANT_COLUMNS: Record<string, string> = {
  createdAt: "users.createdAt",
};

export const applyUserFilters = (
  query: any,
  filters: Record<string, unknown> = {},
) => {
  for (const [key, rawValue] of Object.entries(filters)) {
    const values = toValues(rawValue);
    if (values.length === 0) continue;

    // Roles are many-to-many, so a user matches when any assigned role is
    // in the selected set.
    if (key === "roles") {
      query = query.where("users.id", "in", (eb: any) =>
        eb
          .selectFrom("user_roles")
          .select("user_roles.userId")
          .where("user_roles.roleId", "in", values),
      );
      continue;
    }

    const numericColumn = NUMERIC_COLUMNS[key];
    if (numericColumn) {
      const numbers = values.map(Number).filter(Number.isFinite);

      if (numbers.length === 0) continue;

      query =
        numbers.length > 1
          ? query.where(numericColumn, "in", numbers)
          : query.where(numericColumn, "=", numbers[0]);
      continue;
    }

    const instantColumn = INSTANT_COLUMNS[key];
    if (instantColumn) {
      const range = toInstantRange(values);

      if (range) {
        query = query.where((eb: any) =>
          eb.between(instantColumn, range[0], range[1]),
        );
      }
    }
  }

  return query;
};
