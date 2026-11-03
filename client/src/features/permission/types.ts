export type Permission = {
  id: string;
  name: string;
  resource: string;
  action: string;
  description: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type CreatePermission = {
  name: string;
  description: string;
  resource: string;
  action: string;
};
