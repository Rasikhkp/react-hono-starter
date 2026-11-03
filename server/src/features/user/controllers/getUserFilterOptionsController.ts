import type { Context } from "hono";
import { getUserFilterOptions } from "../services/getUserFilterOptions";

export const getUserFilterOptionsController = async (c: Context) => {
  const options = await getUserFilterOptions();

  return c.json({ data: options });
};
