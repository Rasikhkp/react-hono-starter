import { db } from "@/db/database";

export const getUserFilterOptions = async () => {
  const roles = await db
    .selectFrom("roles")
    .select(["id", "name"])
    .orderBy("name", "asc")
    .execute();

  return { roles };
};
