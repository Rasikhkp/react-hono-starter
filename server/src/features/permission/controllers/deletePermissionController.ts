import type { Context } from "hono";
import { validateData } from "@/lib/validateData";
import { deletePermissionSchema } from "../schemas/deletePermissionSchema";
import { deletePermission } from "../services/deletePermission";

export const deletePermissionController = async (c: Context) => {
  const id = c.req.param("id");
  const validated = validateData({ id }, deletePermissionSchema);

  await deletePermission(validated);

  return c.json({ data: null });
};
