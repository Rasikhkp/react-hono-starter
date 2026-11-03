import { Trash2 } from "lucide-react";
import {
  buildActionColumns,
  buildRows,
  toggleGranted,
} from "@/features/permission/lib/permissionMatrix";
import type { Permission } from "@/features/permission/types";
import { Button } from "@/shared/components/ui/button";
import { Label } from "@/shared/components/ui/label";
import { Switch } from "@/shared/components/ui/switch";

type PermissionBoardProps = {
  permissions: Permission[];
  value: Set<string>;
  onValueChange: (next: Set<string>) => void;
  permissionsInUse: Set<string>;
  canDelete: boolean;
  onDelete: (permission: { id: string; name: string }) => void;
  disabled?: boolean;
};

export function PermissionBoard({
  permissions,
  value,
  onValueChange,
  permissionsInUse,
  canDelete,
  onDelete,
  disabled = false,
}: PermissionBoardProps) {
  const columns = buildActionColumns(permissions);
  const rows = buildRows(permissions, columns);

  if (rows.length === 0) {
    return (
      <div className="py-6 text-center text-sm text-muted-foreground">
        No permissions found.
      </div>
    );
  }

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {rows.map((row) => (
        <div key={row.resource} className="rounded-lg border bg-background p-3">
          <div className="mb-2 text-sm font-medium capitalize">
            {row.resource}
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            {row.cells.map((cell) => {
              if (!cell.exists || !cell.permissionId) {
                return null;
              }

              const permissionId = cell.permissionId;
              const permissionName = `${row.resource}:${cell.action}`;
              const usedByRole = permissionsInUse.has(permissionId);

              return (
                <div
                  key={cell.action}
                  className="flex items-center justify-between gap-2"
                >
                  <Label className="min-w-0 cursor-pointer gap-2 font-normal">
                    <Switch
                      checked={value.has(permissionId)}
                      disabled={disabled}
                      onCheckedChange={() =>
                        onValueChange(toggleGranted(value, permissionId))
                      }
                      aria-label={permissionName}
                    />
                    <span className="truncate text-sm capitalize">
                      {cell.action}
                    </span>
                  </Label>
                  {canDelete && (
                    <Button
                      type="button"
                      size="icon-xs"
                      variant="ghost"
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                      disabled={usedByRole}
                      title={
                        usedByRole
                          ? "Permission is assigned to a role"
                          : `Delete ${permissionName}`
                      }
                      aria-label={`Delete ${permissionName}`}
                      onClick={() =>
                        onDelete({ id: permissionId, name: permissionName })
                      }
                    >
                      <Trash2 />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
