import type { Context } from "hono";
import { validateData } from "@/lib/validateData";
import { deleteRoleSchema } from "../schemas/deleteRoleSchema";
import { getRole } from "../services/getRole";

export const getRoleController = async (c: Context) => {
  const id = c.req.param("id");
  const validated = validateData({ id }, deleteRoleSchema);

  const role = await getRole(validated.id);

  return c.json({ data: role });
};
