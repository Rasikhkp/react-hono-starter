import { type } from "arktype";

export const createPermissionSchema = type({
  name: type("string >= 2").configure({
    message: "Name must be at least 2 characters",
  }),
  description: type("string >= 2").configure({
    message: "Description must be at least 2 characters",
  }),
  resource: type("string >= 1").configure({
    message: "Resource is required",
  }),
  action: type("string >= 1").configure({
    message: "Action is required",
  }),
});
