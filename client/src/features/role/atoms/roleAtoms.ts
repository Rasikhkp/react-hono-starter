import { atom } from "jotai";
import type { Role } from "../types";

export type RoleDialogMode = "create" | "edit" | "view";

export const roleDialogAtom = atom<{
  open: boolean;
  mode: RoleDialogMode;
  role: Role | null;
}>({
  open: false,
  mode: "create",
  role: null,
});

export const deleteDialogOpenAtom = atom(false);
export const selectedRoleAtom = atom<Role | null>(null);
