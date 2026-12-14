import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useSetAtom } from "jotai";
import { Plus } from "lucide-react";
import { roleDialogAtom } from "@/features/role/atoms/roleAtoms";
import { DeleteRoleDialog } from "@/features/role/components/DeleteRoleDialog";
import { RoleDialog } from "@/features/role/components/RoleDialog";
import { RolesPanel } from "@/features/role/components/RolesPanel";
import type { Role } from "@/features/role/types";
import { RequirePermission } from "@/shared/components/errors/RequirePermission";
import { Button } from "@/shared/components/ui/button";
import { usePermission } from "@/shared/hooks/usePermission";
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

  const setRoleDialog = useSetAtom(roleDialogAtom);
  const { hasPermission } = usePermission();
  const canCreateRole = hasPermission("roles:create");

  const rolesQuery = useQuery({
    queryKey: ["roles"],
    queryFn: () =>
      api
        .get("roles", { credentials: "include" })
        .json<{ data: Role[] | null; error: unknown | null }>(),
  });

  const roles = rolesQuery.data?.data ?? [];

  return (
    <RequirePermission permission="roles:read">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0 text-3xl font-bold">Role Management</div>
        {canCreateRole && (
          <Button
            onClick={() =>
              setRoleDialog({ open: true, mode: "create", role: null })
            }
          >
            <Plus />
            Create Role
          </Button>
        )}
      </div>

      <RolesPanel
        roles={roles}
        isLoading={rolesQuery.isLoading}
        isError={rolesQuery.isError}
      />

      <RoleDialog />
      <DeleteRoleDialog />
    </RequirePermission>
  );
}
