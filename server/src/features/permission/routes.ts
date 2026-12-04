import { Hono } from "hono";
import { authorize } from "../../middlewares/authorizeMiddleware";
import { getPermissionsController } from "./controllers/getPermissionsController";

const permissionRoutes = new Hono();

permissionRoutes.get(
  "/permissions",
  authorize("roles:read"),
  getPermissionsController
);

export { permissionRoutes };
