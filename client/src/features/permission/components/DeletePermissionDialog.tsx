import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/main";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { Button } from "@/shared/components/ui/button";
import { toastManager } from "@/shared/components/ui/toast";
import { api } from "@/shared/lib/api";
import { parseSafeError } from "@/shared/lib/error";

export type PermissionToDelete = {
  id: string;
  name: string;
};

type DeletePermissionDialogProps = {
  permission: PermissionToDelete | null;
  onOpenChange: (open: boolean) => void;
  onDeleted: (permissionId: string) => void;
};

export function DeletePermissionDialog({
  permission,
  onOpenChange,
  onDeleted,
}: DeletePermissionDialogProps) {
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return api
        .delete(`permissions/${id}`, {
          credentials: "include",
        })
        .json();
    },
    onSuccess: () => {
      toastManager.add({
        type: "success",
        title: "Permission deleted",
      });
      queryClient.invalidateQueries({ queryKey: ["permissions"] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      if (permission) {
        onDeleted(permission.id);
      }
      onOpenChange(false);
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

  return (
    <AlertDialog
      open={permission !== null}
      onOpenChange={(open) => {
        if (!open && deleteMutation.isPending) return;
        onOpenChange(open);
      }}
    >
      <AlertDialogPopup>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete permission?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. Permission{" "}
            <strong className="font-medium text-foreground">
              {permission?.name}
            </strong>{" "}
            will be permanently removed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose
            render={
              <Button variant="ghost" disabled={deleteMutation.isPending} />
            }
          >
            Cancel
          </AlertDialogClose>
          <Button
            variant="destructive"
            loading={deleteMutation.isPending}
            onClick={() => permission && deleteMutation.mutate(permission.id)}
          >
            Delete Permission
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}
