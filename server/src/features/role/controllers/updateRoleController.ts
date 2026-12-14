import type { Context } from "hono";
import { validateData } from "@/lib/validateData";
import { updateRoleSchema } from "../schemas/updateRoleSchema";
import { updateRole } from "../services/updateRole";

export const updateRoleController = async (c: Context) => {
  const body = await c.req.json<unknown>();
  const id = c.req.param("id");
  const validated = validateData(
    {
      id,
      ...(typeof body === "object" && body !== null && !Array.isArray(body)
        ? body
        : {}),
    },
    updateRoleSchema,
  );

  await updateRole(validated);

  return c.json({ data: null });
};
