import { atom } from "jotai";
import type { Role } from "../types";

export const editDialogOpenAtom = atom(false);
export const deleteDialogOpenAtom = atom(false);
export const selectedRoleAtom = atom<Role | null>(null);
