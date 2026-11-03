import { useStore } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/main";
import { FieldGroup } from "@/shared/components/ui/field";
import { toastManager } from "@/shared/components/ui/toast";
import { api } from "@/shared/lib/api";
import { parseSafeError } from "@/shared/lib/error";
import { useAppForm } from "@/shared/lib/form";
import { createPermissionSchema } from "../schemas/createPermissionSchema";
import type { CreatePermission } from "../types";

type PermissionFormProps = {
  onSuccess: () => void;
};

export const PermissionForm = (props: PermissionFormProps) => {
  const handleError = (error: unknown) => {
    const parsedError = parseSafeError(error);

    toastManager.add({
      type: "error",
      title: "Error occurred",
      description: parsedError.message,
    });
  };

  const createMutation = useMutation({
    mutationFn: async (data: CreatePermission) => {
      return api
        .post("permissions", {
          credentials: "include",
          json: data,
        })
        .json();
    },
    onSuccess: () => {
      toastManager.add({
        type: "success",
        title: "Permission created",
      });
      queryClient.invalidateQueries({ queryKey: ["permissions"] });
      props.onSuccess();
    },
    onError: handleError,
  });

  const form = useAppForm({
    defaultValues: {
      resource: "",
      action: "",
      description: "",
    },
    validators: {
      onSubmit: createPermissionSchema,
    },
    onSubmit: ({ value }) => {
      createMutation.mutate({
        name: `${value.resource}:${value.action}`,
        resource: value.resource,
        action: value.action,
        description: value.description,
      });
    },
  });

  const values = useStore(form.baseStore, (state) => state.values);
  const previewName =
    values.resource.trim() !== "" && values.action.trim() !== ""
      ? `${values.resource}:${values.action}`
      : "";

  return (
    <form
      id="permission-form"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <FieldGroup>
        <div className="grid grid-cols-2 gap-4">
          <form.AppField name="resource">
            {(field) => (
              <field.TextField
                label="Resource"
                placeholder="e.g. users"
                required
              />
            )}
          </form.AppField>

          <form.AppField name="action">
            {(field) => (
              <field.TextField
                label="Action"
                placeholder="e.g. read"
                required
              />
            )}
          </form.AppField>
        </div>

        <form.AppField name="description">
          {(field) => (
            <field.TextField
              label="Description"
              placeholder="What this permission allows..."
              required
            />
          )}
        </form.AppField>

        <div className="flex items-center gap-2 rounded-md bg-muted/50 px-3 py-2">
          <span className="text-xs text-muted-foreground">Name</span>
          <code className="text-xs font-medium text-primary">
            {previewName || "resource:action"}
          </code>
        </div>
      </FieldGroup>
    </form>
  );
};
