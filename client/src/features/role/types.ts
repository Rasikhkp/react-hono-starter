import type { Permission } from "@/features/permission/types";

export type Role = {
  id: string;
  name: string;
  description: string | null;
  permissions: Permission[];
  memberCount: number;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type CreateRole = {
  name: string;
  description?: string;
  permissions: string[];
};

export type EditRole = {
  name: string;
  description?: string;
  permissions: string[];
};
