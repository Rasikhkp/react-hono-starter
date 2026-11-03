import { Context } from "hono";
import { parseListQuery } from "@/lib/parseListQuery";
import { getUsers } from "../services/getUsers";

export const getUsersController = async (c: Context) => {
  const params = parseListQuery(c.req.query());
  const result = await getUsers(params);

  return c.json({ data: result });
};
