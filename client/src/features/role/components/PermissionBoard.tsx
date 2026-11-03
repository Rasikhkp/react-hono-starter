import {
  buildActionColumns,
  buildRows,
  toggleGranted,
} from "@/features/permission/lib/permissionMatrix";
import type { Permission } from "@/features/permission/types";
import { Checkbox } from "@/shared/components/ui/checkbox";

type PermissionBoardProps = {
  permissions: Permission[];
  value: Set<string>;
  onValueChange: (next: Set<string>) => void;
  disabled?: boolean;
};

export function PermissionBoard({
  permissions,
  value,
  onValueChange,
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

              return (
                <label
                  key={cell.action}
                  className="flex cursor-pointer items-center gap-2"
                >
                  <Checkbox
                    checked={value.has(permissionId)}
                    disabled={disabled}
                    onCheckedChange={() =>
                      onValueChange(toggleGranted(value, permissionId))
                    }
                    aria-label={`${row.resource}:${cell.action}`}
                  />
                  <span className="text-sm">{cell.action}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
