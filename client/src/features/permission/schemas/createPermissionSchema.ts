import { type } from "arktype";

export const createPermissionSchema = type({
  resource: type("string >= 1").configure({
    message: "Resource is required",
  }),
  action: type("string >= 1").configure({
    message: "Action is required",
  }),
});
