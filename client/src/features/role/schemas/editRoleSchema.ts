import { type } from "arktype";

export const editRoleSchema = type({
  name: type("string >= 2").configure({
    message: "Name must be at least 2 characters",
  }),
  "description?": "string",
});
