import { Context } from "hono";
import { editUserSchema } from "../schemas/editUserSchema";
import { editUser } from "../services/editUser";
import { validateData } from "@/lib/validateData";

export const editUserController = async (c: Context) => {
  const body = await c.req.json<unknown>();
  const id = c.req.param('id')
  const validated = validateData(
    {
      id,
      ...(typeof body === "object" && body !== null && !Array.isArray(body)
        ? body
        : {}),
    },
    editUserSchema,
  );
  await editUser(validated);

  return c.json({ data: null });
}
