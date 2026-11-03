import { Hono } from "hono";
import { authorize } from "../../middlewares/authorizeMiddleware";
import { getRolesController } from "./controllers/getRolesController";
import { getRoleController } from "./controllers/getRoleController";
import { createRoleController } from "./controllers/createRoleController";
import { updateRoleController } from "./controllers/updateRoleController";
import { deleteRoleController } from "./controllers/deleteRoleController";

const roleRoutes = new Hono();

roleRoutes.get("/roles", authorize("roles:read"), getRolesController);
roleRoutes.get("/roles/:id", authorize("roles:read"), getRoleController);
roleRoutes.post("/roles", authorize("roles:create"), createRoleController);
roleRoutes.put("/roles/:id", authorize("roles:update"), updateRoleController);
roleRoutes.delete("/roles/:id", authorize("roles:delete"), deleteRoleController);

export { roleRoutes };
