import type { Context } from "hono";
import { validateData } from "@/lib/validateData";
import { createPermissionSchema } from "../schemas/createPermissionSchema";
import { createPermission } from "../services/createPermission";

export const createPermissionController = async (c: Context) => {
  const body = await c.req.json();
  const validated = validateData(body, createPermissionSchema);

  await createPermission(validated);

  return c.json({ data: null });
};
