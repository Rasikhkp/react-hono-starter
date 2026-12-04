import { useMutation, useQuery } from "@tanstack/react-query";
import { useAtom } from "jotai";
import { type RefObject, useId, useRef, useState } from "react";
import type { Permission } from "@/features/permission/types";
import { queryClient } from "@/main";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { toastManager } from "@/shared/components/ui/toast";
import { usePermission } from "@/shared/hooks/usePermission";
import { api } from "@/shared/lib/api";
import { parseSafeError } from "@/shared/lib/error";
import { useAppForm } from "@/shared/lib/form";
import { roleDialogAtom } from "../atoms/roleAtoms";
import { createRoleSchema } from "../schemas/createRoleSchema";
import { editRoleSchema } from "../schemas/editRoleSchema";
import type { Role } from "../types";
import { PermissionSwitches } from "./PermissionSwitches";

function sameIds(a: Set<string>, b: Set<string>) {
  if (a.size !== b.size) return false;
  for (const id of a) {
    if (!b.has(id)) return false;
  }
  return true;
}

function countPhrase(count: number, singular: string) {
  return `${count} ${count === 1 ? singular : `${singular}s`}`;
}

type RoleDialogFormProps = {
  mode: "create" | "edit" | "view";
  role: Role | null;
  permissions: Permission[];
  permissionsLoading: boolean;
  permissionsError: boolean;
  canUpdate: boolean;
  allowCloseRef: RefObject<() => boolean>;
  onEdit: () => void;
  onClose: () => void;
};

function RoleDialogForm({
  mode,
  role,
  permissions,
  permissionsLoading,
  permissionsError,
  canUpdate,
  allowCloseRef,
  onEdit,
  onClose,
}: RoleDialogFormProps) {
  const readOnly = mode === "view";
  const nameId = useId();
  const descriptionId = useId();
  const [granted, setGranted] = useState<Set<string>>(
    () =>
      new Set(
        mode === "create"
          ? []
          : (role?.permissions.map((permission) => permission.name) ?? []),
      ),
  );
  const initialGranted = useRef(granted);
  const grantedRef = useRef(granted);
  grantedRef.current = granted;

  const saveMutation = useMutation({
    mutationFn: async (data: {
      name: string;
      description: string;
      permissions: string[];
    }) => {
      const json = {
        name: data.name,
        description: data.description,
        permissions: data.permissions,
      };

      if (mode === "edit" && role) {
        return api
          .put(`roles/${role.id}`, { credentials: "include", json })
          .json();
      }

      return api.post("roles", { credentials: "include", json }).json();
    },
    onSuccess: () => {
      toastManager.add({
        type: "success",
        title: mode === "edit" ? "Role updated" : "Role created",
      });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      onClose();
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

  const form = useAppForm({
    defaultValues: {
      name: mode === "create" ? "" : (role?.name ?? ""),
      description: mode === "create" ? "" : (role?.description ?? ""),
    },
    validators: {
      onSubmit: mode === "edit" ? editRoleSchema : createRoleSchema,
      onChange: mode === "edit" ? editRoleSchema : createRoleSchema,
    },
    onSubmit: ({ value }) => {
      saveMutation.mutate({
        name: value.name,
        description: value.description,
        permissions: Array.from(grantedRef.current),
      });
    },
  });

  allowCloseRef.current = () => {
    if (readOnly) return true;
    const dirty =
      form.state.isDirty || !sameIds(granted, initialGranted.current);
    if (!dirty) return true;
    return window.confirm("Discard unsaved changes?");
  };

  const title =
    mode === "create"
      ? "Add Role"
      : mode === "edit"
        ? "Edit Role"
        : (role?.name ?? "Role");
  const description =
    mode === "create"
      ? "Create a new role and assign permissions."
      : mode === "edit"
        ? "Update this role and its permissions."
        : `${countPhrase(role?.memberCount ?? 0, "member")} · ${countPhrase(role?.permissions.length ?? 0, "permission")}`;

  return (
    <>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogPanel>
        <form
          id="role-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (readOnly) return;
            form.handleSubmit();
          }}
        >
          <div className="grid gap-5">
            <form.AppField name="name">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={nameId}>
                      Role Name
                      {!readOnly && <span className="text-red-500">*</span>}
                    </FieldLabel>
                    <Input
                      id={nameId}
                      name={field.name}
                      value={field.state.value}
                      readOnly={readOnly}
                      placeholder="Type in here"
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      aria-invalid={isInvalid}
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.AppField>

            <form.AppField name="description">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={descriptionId}>Description</FieldLabel>
                  <Input
                    id={descriptionId}
                    name={field.name}
                    value={field.state.value}
                    readOnly={readOnly}
                    placeholder="What this role is for"
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </Field>
              )}
            </form.AppField>

            <Field>
              <FieldLabel>Permissions</FieldLabel>
              {permissionsLoading ? (
                <div className="grid gap-3" aria-hidden="true">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : permissionsError ? (
                <div className="text-sm text-destructive">
                  Failed to load permissions.
                </div>
              ) : (
                <PermissionSwitches
                  permissions={permissions}
                  value={granted}
                  onValueChange={setGranted}
                  readOnly={readOnly}
                />
              )}
            </Field>
          </div>
        </form>
      </DialogPanel>
      {(mode !== "view" || canUpdate) && (
        <DialogFooter>
          {mode === "view" ? (
            <Button type="button" onClick={onEdit}>
              Edit Role
            </Button>
          ) : (
            <Button
              type="submit"
              form="role-form"
              loading={saveMutation.isPending}
              disabled={permissionsLoading || permissionsError}
            >
              {mode === "create" ? "Create Role" : "Save"}
            </Button>
          )}
        </DialogFooter>
      )}
    </>
  );
}

export function RoleDialog() {
  const [dialog, setDialog] = useAtom(roleDialogAtom);
  const allowCloseRef = useRef<() => boolean>(() => true);
  const { hasPermission } = usePermission();

  const permissionsQuery = useQuery({
    queryKey: ["permissions"],
    enabled: dialog.open,
    queryFn: () =>
      api
        .get("permissions", { credentials: "include" })
        .json<{ data: Permission[] | null }>(),
  });

  return (
    <Dialog
      open={dialog.open}
      onOpenChange={(open) => {
        if (open) return;
        if (!allowCloseRef.current()) return;
        setDialog((current) => ({ ...current, open: false }));
      }}
    >
      <DialogPopup className="sm:max-w-2xl">
        {dialog.open && (
          <RoleDialogForm
            key={`${dialog.mode}-${dialog.role?.id ?? "new"}`}
            mode={dialog.mode}
            role={dialog.role}
            permissions={permissionsQuery.data?.data ?? []}
            permissionsLoading={permissionsQuery.isLoading}
            permissionsError={permissionsQuery.isError}
            canUpdate={hasPermission("roles:update")}
            allowCloseRef={allowCloseRef}
            onEdit={() =>
              setDialog((current) => ({ ...current, mode: "edit" }))
            }
            onClose={() =>
              setDialog((current) => ({ ...current, open: false }))
            }
          />
        )}
      </DialogPopup>
    </Dialog>
  );
}
