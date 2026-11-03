import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/main";
import { FieldGroup } from "@/shared/components/ui/field";
import { toastManager } from "@/shared/components/ui/toast";
import { api } from "@/shared/lib/api";
import { parseSafeError } from "@/shared/lib/error";
import { useAppForm } from "@/shared/lib/form";
import { createRoleSchema } from "../schemas/createRoleSchema";
import { editRoleSchema } from "../schemas/editRoleSchema";
import type { CreateRole, EditRole, Role } from "../types";

type RoleFormProps = {
  mode: "create" | "edit";
  role?: Role;
  permissionIds: string[];
  onSuccess: () => void;
};

export const RoleForm = ({
  mode,
  role,
  permissionIds,
  onSuccess,
}: RoleFormProps) => {
  const isEdit = mode === "edit";

  const handleError = (error: unknown) => {
    const parsedError = parseSafeError(error);

    toastManager.add({
      type: "error",
      title: "Error occurred",
      description: parsedError.message,
    });
  };

  const createMutation = useMutation({
    mutationFn: async (data: CreateRole) => {
      return api
        .post("roles", {
          credentials: "include",
          json: data,
        })
        .json();
    },
    onSuccess: () => {
      toastManager.add({
        type: "success",
        title: "Role created",
      });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      onSuccess();
    },
    onError: handleError,
  });

  const editMutation = useMutation({
    mutationFn: async (data: EditRole & { id: string }) => {
      return api
        .put(`roles/${data.id}`, {
          credentials: "include",
          json: data,
        })
        .json();
    },
    onSuccess: () => {
      toastManager.add({
        type: "success",
        title: "Role updated",
      });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      onSuccess();
    },
    onError: handleError,
  });

  const form = useAppForm({
    defaultValues: {
      name: isEdit ? (role?.name ?? "") : "",
      description: isEdit ? (role?.description ?? "") : "",
    },
    validators: {
      onSubmit: isEdit ? editRoleSchema : createRoleSchema,
      onChange: isEdit ? editRoleSchema : createRoleSchema,
    },
    onSubmit: ({ value }) => {
      const payload = {
        name: value.name,
        description: value.description,
        permissionIds,
      };

      if (isEdit && role) {
        editMutation.mutate({ id: role.id, ...payload });
        return;
      }

      createMutation.mutate(payload);
    },
  });

  return (
    <form
      id="role-form"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <FieldGroup>
        <form.AppField name="name">
          {(field) => (
            <field.TextField label="Name" placeholder="e.g. Editor" required />
          )}
        </form.AppField>

        <form.AppField name="description">
          {(field) => (
            <field.TextField
              label="Description"
              placeholder="What this role can do..."
            />
          )}
        </form.AppField>
      </FieldGroup>
    </form>
  );
};
