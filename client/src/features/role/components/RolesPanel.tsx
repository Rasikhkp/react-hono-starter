import { useMutation, useQuery } from "@tanstack/react-query";
import { useSetAtom } from "jotai";
import { KeyRound, Pencil, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CreatePermissionDialog } from "@/features/permission/components/CreatePermissionDialog";
import {
  DeletePermissionDialog,
  type PermissionToDelete,
} from "@/features/permission/components/DeletePermissionDialog";
import type { Permission } from "@/features/permission/types";
import { queryClient } from "@/main";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { toastManager } from "@/shared/components/ui/toast";
import { api } from "@/shared/lib/api";
import { parseSafeError } from "@/shared/lib/error";
import { cn } from "@/shared/lib/utils";
import {
  deleteDialogOpenAtom,
  editDialogOpenAtom,
  selectedRoleAtom,
} from "../atoms/roleAtoms";
import type { Role } from "../types";
import { PermissionBoard } from "./PermissionBoard";

type RolesPanelProps = {
  roles: Role[];
  isLoading: boolean;
  isError: boolean;
  canCreatePermission: boolean;
  canDeletePermission: boolean;
  canUpdate: boolean;
  canDelete: boolean;
};

function sameIds(a: Set<string>, b: Set<string>) {
  if (a.size !== b.size) return false;
  for (const id of a) {
    if (!b.has(id)) return false;
  }
  return true;
}

function RolesPanelSkeleton() {
  return (
    <div
      className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]"
      aria-hidden="true"
    >
      <div className="h-fit overflow-hidden rounded-lg border bg-background">
        <div className="border-b px-4 py-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="mt-2 h-3 w-20" />
        </div>
        <div className="divide-y">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-32 max-w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border bg-background">
        <div className="border-b p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-5 w-24 rounded-full" />
          </div>
          <Skeleton className="mt-2 h-4 w-56 max-w-full" />
        </div>

        <div className="p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-32 rounded-md" />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        </div>

        <div className="border-t px-5 py-3">
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
    </div>
  );
}

export function RolesPanel({
  roles,
  isLoading,
  isError,
  canCreatePermission,
  canDeletePermission,
  canUpdate,
  canDelete,
}: RolesPanelProps) {
  const setSelectedRole = useSetAtom(selectedRoleAtom);
  const setEditDialogOpen = useSetAtom(editDialogOpenAtom);
  const setDeleteDialogOpen = useSetAtom(deleteDialogOpenAtom);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Set<string>>(new Set());
  const [dirty, setDirty] = useState(false);
  const [permissionToDelete, setPermissionToDelete] =
    useState<PermissionToDelete | null>(null);

  const selectedRole =
    roles.find((role) => role.id === selectedId) ?? roles[0] ?? null;

  const savedPermissionIds = useMemo(
    () =>
      new Set(
        selectedRole?.permissions.map((permission) => permission.id) ?? [],
      ),
    [selectedRole],
  );

  const permissionsInUse = useMemo(
    () =>
      new Set(
        roles.flatMap((role) =>
          role.permissions.map((permission) => permission.id),
        ),
      ),
    [roles],
  );

  useEffect(() => {
    if (selectedId && roles.some((role) => role.id === selectedId)) return;
    setSelectedId(roles[0]?.id ?? null);
  }, [roles, selectedId]);

  useEffect(() => {
    if (!selectedRole) return;
    setDraft(
      new Set(selectedRole.permissions.map((permission) => permission.id)),
    );
    setDirty(false);
  }, [selectedRole?.id, selectedRole?.permissions]);

  const permissionsQuery = useQuery({
    queryKey: ["permissions"],
    queryFn: () =>
      api
        .get("permissions", { credentials: "include" })
        .json<{ data: Permission[] | null }>(),
  });

  const editDetails = () => {
    if (!selectedRole || dirty || !canUpdate) return;
    setSelectedRole(selectedRole);
    setEditDialogOpen(true);
  };

  const removeRole = (role: Role) => {
    if (role.memberCount > 0 || !canDelete) return;
    setSelectedRole(role);
    setDeleteDialogOpen(true);
  };

  const selectRole = (role: Role) => {
    if (role.id === selectedId) return;
    if (dirty && !window.confirm("Discard unsaved changes?")) return;
    setSelectedId(role.id);
  };

  const saveMutation = useMutation({
    mutationFn: async (data: {
      id: string;
      name: string;
      description: string | null;
      permissionIds: string[];
    }) => {
      return api
        .put(`roles/${data.id}`, {
          credentials: "include",
          json: {
            name: data.name,
            description: data.description,
            permissionIds: data.permissionIds,
          },
        })
        .json();
    },
    onSuccess: () => {
      setDirty(false);
      toastManager.add({ type: "success", title: "Role updated" });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error: unknown) => {
      const parsedError = parseSafeError(error);

      toastManager.add({
        type: "error",
        title: "Error occurred",
        description: parsedError.message,
      });
    },
  });

  const handleSave = () => {
    if (!selectedRole || !canUpdate) return;
    saveMutation.mutate({
      id: selectedRole.id,
      name: selectedRole.name,
      description: selectedRole.description,
      permissionIds: Array.from(draft),
    });
  };

  const handleValueChange = (next: Set<string>) => {
    if (!canUpdate) return;
    setDraft(next);
    setDirty(!sameIds(next, savedPermissionIds));
  };

  const resetPermissions = () => {
    setDraft(new Set(savedPermissionIds));
    setDirty(false);
  };

  const handlePermissionDeleted = (permissionId: string) => {
    if (!draft.has(permissionId)) return;

    const next = new Set(draft);
    next.delete(permissionId);
    setDraft(next);
    setDirty(!sameIds(next, savedPermissionIds));
  };

  if (isLoading) {
    return <RolesPanelSkeleton />;
  }

  if (isError) {
    return <div className="text-destructive">Failed to load roles.</div>;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="h-fit overflow-hidden rounded-lg border bg-background">
        <div className="border-b px-4 py-3">
          <div className="text-sm font-semibold">Roles</div>
          <div className="text-xs text-muted-foreground">
            {roles.length} role{roles.length === 1 ? "" : "s"}
          </div>
        </div>
        {roles.length === 0 ? (
          <div className="px-4 py-6 text-sm text-muted-foreground">
            No roles found.
          </div>
        ) : (
          <div className="divide-y">
            {roles.map((role) => (
              <div
                key={role.id}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 transition-colors hover:bg-accent/50",
                  role.id === selectedRole?.id && "bg-accent/70",
                )}
              >
                <button
                  type="button"
                  onClick={() => selectRole(role)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted">
                    <KeyRound className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">
                      {role.name}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {role.permissions.length} permissions · {role.memberCount}{" "}
                      members
                    </div>
                  </div>
                </button>
                <Button
                  size="icon-sm"
                  variant="outline"
                  disabled={role.memberCount > 0 || !canDelete}
                  title={
                    role.memberCount > 0
                      ? "Roles assigned to users cannot be deleted"
                      : "Delete role"
                  }
                  aria-label="Delete role"
                  onClick={() => removeRole(role)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedRole ? (
        <div className="rounded-lg border bg-background">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b p-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold">{selectedRole.name}</h2>
                <Badge variant="secondary">
                  {selectedRole.permissions.length} permissions
                </Badge>
                <Badge variant="outline">
                  {selectedRole.memberCount} members
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {selectedRole.description || "No description"}
              </p>
            </div>
            <Button
              variant="outline"
              disabled={dirty || !canUpdate}
              title={
                dirty
                  ? "Save permission changes before editing details"
                  : undefined
              }
              onClick={editDetails}
            >
              <Pencil className="h-4 w-4" />
              Edit Details
            </Button>
          </div>

          <div className="p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold">Permissions</div>
              {canCreatePermission && <CreatePermissionDialog />}
            </div>

            {permissionsQuery.isLoading ? (
              <div className="grid gap-3 md:grid-cols-2" aria-hidden="true">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-20 w-full rounded-lg" />
                ))}
              </div>
            ) : permissionsQuery.isError ? (
              <div className="py-6 text-center text-sm text-destructive">
                Failed to load permissions.
              </div>
            ) : (
              <PermissionBoard
                permissions={permissionsQuery.data?.data ?? []}
                value={draft}
                onValueChange={handleValueChange}
                permissionsInUse={permissionsInUse}
                canDelete={canDeletePermission}
                onDelete={setPermissionToDelete}
                disabled={!canUpdate}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3">
            <span className="text-xs text-muted-foreground">
              {dirty ? "Unsaved changes" : "All changes saved"}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={!dirty || !canUpdate}
                onClick={resetPermissions}
              >
                Reset
              </Button>
              <Button
                disabled={!dirty || !canUpdate}
                loading={saveMutation.isPending}
                onClick={handleSave}
              >
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center rounded-lg border bg-background py-16 text-sm text-muted-foreground">
          No roles found.
        </div>
      )}

      <DeletePermissionDialog
        permission={permissionToDelete}
        onOpenChange={(open) => {
          if (!open) setPermissionToDelete(null);
        }}
        onDeleted={handlePermissionDeleted}
      />
    </div>
  );
}
