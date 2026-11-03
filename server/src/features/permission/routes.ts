import { Hono } from "hono";
import { authorize } from "../../middlewares/authorizeMiddleware";
import { getPermissionsController } from "./controllers/getPermissionsController";
import { createPermissionController } from "./controllers/createPermissionController";
import { deletePermissionController } from "./controllers/deletePermissionController";

const permissionRoutes = new Hono();

permissionRoutes.get(
  "/permissions",
  authorize("permissions:read", "roles:read"),
  getPermissionsController
);
permissionRoutes.post(
  "/permissions",
  authorize("permissions:create"),
  createPermissionController
);
permissionRoutes.delete(
  "/permissions/:id",
  authorize("permissions:delete"),
  deletePermissionController
);

export { permissionRoutes };
