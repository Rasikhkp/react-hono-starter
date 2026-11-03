import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useAtomValue } from "jotai";
import { CreateRoleDialog } from "@/features/role/components/CreateRoleDialog";
import { DeleteRoleDialog } from "@/features/role/components/DeleteRoleDialog";
import { EditRoleDialog } from "@/features/role/components/EditRoleDialog";
import { RolesPanel } from "@/features/role/components/RolesPanel";
import type { Role } from "@/features/role/types";
import { authAtom } from "@/shared/atoms/authAtom";
import { RequirePermission } from "@/shared/components/errors/RequirePermission";
import { useUpdateBreadcrumbs } from "@/shared/hooks/useUpdateBreadcrumbs";
import { api } from "@/shared/lib/api";

export const Route = createFileRoute("/admin/roles")({
  component: RouteComponent,
});

function RouteComponent() {
  useUpdateBreadcrumbs([
    { name: "Home", url: "/admin" },
    { name: "Roles", url: "/admin/roles" },
  ]);

  const auth = useAtomValue(authAtom);

  const rolesQuery = useQuery({
    queryKey: ["roles"],
    queryFn: () =>
      api
        .get("roles", { credentials: "include" })
        .json<{ data: Role[] | null; error: unknown | null }>(),
  });

  const roles = rolesQuery.data?.data ?? [];
  const canCreateRole = auth?.permissions?.includes("roles:create") ?? false;
  const canCreatePermission =
    auth?.permissions?.includes("permissions:create") ?? false;
  const canDeletePermission =
    auth?.permissions?.includes("permissions:delete") ?? false;
  const canUpdate = auth?.permissions?.includes("roles:update") ?? false;
  const canDelete = auth?.permissions?.includes("roles:delete") ?? false;

  return (
    <RequirePermission permission="roles:read">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0 text-3xl font-bold">Role Management</div>
        {canCreateRole && <CreateRoleDialog />}
      </div>

      <RolesPanel
        roles={roles}
        isLoading={rolesQuery.isLoading}
        isError={rolesQuery.isError}
        canCreatePermission={canCreatePermission}
        canDeletePermission={canDeletePermission}
        canUpdate={canUpdate}
        canDelete={canDelete}
      />

      <EditRoleDialog />
      <DeleteRoleDialog />
    </RequirePermission>
  );
}
