import { Context } from "hono";
import { getZitadelAuthUrl } from "../services/getZitadelAuthUrl";

export const getZitadelAuthUrlController = async (c: Context) => {
  const authUrl = await getZitadelAuthUrl();

  return c.json({ data: authUrl })
}

