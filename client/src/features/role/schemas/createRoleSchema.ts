import { type } from "arktype";

export const createRoleSchema = type({
  name: type("string >= 2").configure({
    message: "Name must be at least 2 characters",
  }),
  "description?": "string",
});
