import type { Context } from "hono";
import { validateData } from "@/lib/validateData";
import { createRoleSchema } from "../schemas/createRoleSchema";
import { createRole } from "../services/createRole";

export const createRoleController = async (c: Context) => {
  const body = await c.req.json<unknown>();
  const validated = validateData(body, createRoleSchema);

  const roleId = await createRole(validated);

  return c.json({ data: { id: roleId } });
};
