import { useSetAtom } from "jotai";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { usePermission } from "@/shared/hooks/usePermission";
import {
  deleteDialogOpenAtom,
  roleDialogAtom,
  selectedRoleAtom,
} from "../atoms/roleAtoms";
import type { Role } from "../types";

export function RoleCardActions({ role }: { role: Role }) {
  const setRoleDialog = useSetAtom(roleDialogAtom);
  const setSelectedRole = useSetAtom(selectedRoleAtom);
  const setDeleteDialogOpen = useSetAtom(deleteDialogOpenAtom);
  const { hasPermission } = usePermission();
  const canUpdate = hasPermission("roles:update");
  const canDelete = hasPermission("roles:delete");
  const deleteBlocked = role.memberCount > 0;

  return (
    <div className="flex shrink-0 gap-1">
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="View"
              onClick={() => setRoleDialog({ open: true, mode: "view", role })}
            >
              <Eye />
            </Button>
          }
        />
        <TooltipContent>View</TooltipContent>
      </Tooltip>
      {canUpdate && (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label="Edit"
                onClick={() =>
                  setRoleDialog({ open: true, mode: "edit", role })
                }
              >
                <Pencil />
              </Button>
            }
          />
          <TooltipContent>Edit</TooltipContent>
        </Tooltip>
      )}
      {canDelete && (
        <Tooltip>
          <TooltipTrigger
            render={
              <span className="inline-flex">
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="text-destructive"
                  aria-label="Delete"
                  disabled={deleteBlocked}
                  onClick={() => {
                    setSelectedRole(role);
                    setDeleteDialogOpen(true);
                  }}
                >
                  <Trash2 />
                </Button>
              </span>
            }
          />
          <TooltipContent>
            {deleteBlocked
              ? "Roles assigned to users cannot be deleted"
              : "Delete"}
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
