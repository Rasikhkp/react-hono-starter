export type Permission = {
  id: string;
  name: string;
  resource: string;
  action: string;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type CreatePermission = {
  name: string;
  resource: string;
  action: string;
};
