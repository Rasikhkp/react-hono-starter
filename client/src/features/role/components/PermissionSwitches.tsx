import { useMemo, useState } from "react";
import { groupByResource } from "@/features/permission/lib/permissionMatrix";
import type { Permission } from "@/features/permission/types";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Switch } from "@/shared/components/ui/switch";

const ACTION_ORDER = ["read", "create", "update", "delete"];

type PermissionSwitchesProps = {
  permissions: Permission[];
  value: Set<string>;
  onValueChange: (next: Set<string>) => void;
  readOnly?: boolean;
};

function sortByAction(permissions: Permission[]) {
  return [...permissions].sort((a, b) => {
    const aRank = ACTION_ORDER.indexOf(a.action);
    const bRank = ACTION_ORDER.indexOf(b.action);
    const aOrder = aRank === -1 ? ACTION_ORDER.length : aRank;
    const bOrder = bRank === -1 ? ACTION_ORDER.length : bRank;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return a.action.localeCompare(b.action);
  });
}

export function PermissionSwitches({
  permissions,
  value,
  onValueChange,
  readOnly = false,
}: PermissionSwitchesProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return permissions;
    return permissions.filter((permission) => {
      const description = permission.description ?? "";
      return (
        permission.name.toLowerCase().includes(query) ||
        description.toLowerCase().includes(query)
      );
    });
  }, [permissions, search]);

  const grouped = useMemo(() => groupByResource(filtered), [filtered]);
  const visibleNames = filtered.map((permission) => permission.name);
  const allVisibleSelected =
    visibleNames.length > 0 && visibleNames.every((name) => value.has(name));
  const selectedCount = permissions.filter((permission) =>
    value.has(permission.name),
  ).length;

  const toggleName = (name: string) => {
    const next = new Set(value);
    if (next.has(name)) {
      next.delete(name);
    } else {
      next.add(name);
    }
    onValueChange(next);
  };

  const toggleVisible = (checked: boolean) => {
    const next = new Set(value);
    for (const name of visibleNames) {
      if (checked) {
        next.add(name);
      } else {
        next.delete(name);
      }
    }
    onValueChange(next);
  };

  return (
    <div className="rounded-xl border p-4">
      <div className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Filter permissions
      </div>
      <Input
        className="mt-2"
        value={search}
        placeholder="Search by permission name or description"
        onChange={(event) => setSearch(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.preventDefault();
        }}
      />

      <div className="mt-4">
        {readOnly ? (
          <div className="text-sm text-muted-foreground">
            {selectedCount} of {permissions.length} selected
          </div>
        ) : (
          <Label className="w-fit gap-3 font-normal">
            <Switch
              checked={allVisibleSelected}
              disabled={visibleNames.length === 0}
              onCheckedChange={toggleVisible}
              aria-label={`Select all (${visibleNames.length})`}
            />
            <span>Select all ({visibleNames.length})</span>
          </Label>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="py-6 text-center text-sm text-muted-foreground">
          No permissions match.
        </div>
      ) : (
        <div className="mt-4 space-y-5">
          {Array.from(grouped.entries()).map(([resource, items]) => (
            <div key={resource}>
              <div className="mb-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {resource}
              </div>
              <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                {sortByAction(items).map((permission) => (
                  <Label
                    key={permission.name}
                    className="items-start gap-3 font-normal"
                  >
                    <Switch
                      className="mt-0.5"
                      checked={value.has(permission.name)}
                      disabled={readOnly}
                      onCheckedChange={() => toggleName(permission.name)}
                      aria-label={permission.name}
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">
                        {permission.name}
                      </span>
                      {permission.description ? (
                        <span className="mt-0.5 block text-sm text-muted-foreground">
                          {permission.description}
                        </span>
                      ) : null}
                    </span>
                  </Label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
