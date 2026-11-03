export type MatrixPermission = {
  id: string;
  resource: string;
  action: string;
};

const CRUD_ORDER = ["read", "create", "update", "delete"];

export function buildActionColumns(permissions: MatrixPermission[]): string[] {
  const actions = Array.from(new Set(permissions.map((p) => p.action)));
  const crud = CRUD_ORDER.filter((a) => actions.includes(a));
  const rest = actions.filter((a) => !CRUD_ORDER.includes(a)).sort();
  return [...crud, ...rest];
}

export type MatrixRowCell = {
  action: string;
  exists: boolean;
  permissionId: string | null;
};

export type MatrixRow = {
  cells: MatrixRowCell[];
  resource: string;
};

export function buildRows(
  permissions: MatrixPermission[],
  columns: string[],
): MatrixRow[] {
  const byResource = new Map<string, Map<string, string>>();
  for (const p of permissions) {
    const actions = byResource.get(p.resource);
    if (actions) {
      actions.set(p.action, p.id);
    } else {
      byResource.set(p.resource, new Map([[p.action, p.id]]));
    }
  }

  const resourceEntries = Array.from(byResource.entries()).sort(([a], [b]) =>
    a.localeCompare(b),
  );

  return resourceEntries.map(([resource, actions]) => ({
    resource,
    cells: columns.map((action) => {
      const permissionId = actions.get(action);
      return permissionId
        ? { action, exists: true, permissionId }
        : { action, exists: false, permissionId: null };
    }),
  }));
}

export function rowGrantedActions(
  row: MatrixRow,
  granted: Set<string>,
): string[] {
  return row.cells
    .filter((c) => c.exists && c.permissionId && granted.has(c.permissionId))
    .map((c) => c.action);
}

export function rowActionCount(row: MatrixRow, granted: Set<string>): number {
  return row.cells.filter(
    (c) => c.exists && c.permissionId && granted.has(c.permissionId),
  ).length;
}

export function toggleGranted(
  granted: Set<string>,
  permissionId: string,
): Set<string> {
  const next = new Set(granted);
  if (next.has(permissionId)) {
    next.delete(permissionId);
  } else {
    next.add(permissionId);
  }
  return next;
}

export function toggleRow(
  granted: Set<string>,
  row: MatrixRow,
  checked: boolean,
): Set<string> {
  const next = new Set(granted);
  for (const cell of row.cells) {
    if (cell.exists && cell.permissionId) {
      if (checked) {
        next.add(cell.permissionId);
      } else {
        next.delete(cell.permissionId);
      }
    }
  }
  return next;
}

export function isRowAllChecked(row: MatrixRow, granted: Set<string>): boolean {
  const rowIds = collectRowIds(row);
  if (rowIds.length === 0) return false;
  return rowIds.every((id) => granted.has(id));
}

export function isRowIndeterminate(
  row: MatrixRow,
  granted: Set<string>,
): boolean {
  const rowIds = collectRowIds(row);
  const checkedCount = rowIds.filter((id) => granted.has(id)).length;
  return checkedCount > 0 && checkedCount < rowIds.length;
}

function collectRowIds(row: MatrixRow): string[] {
  const rowIds: string[] = [];
  for (const cell of row.cells) {
    if (cell.exists && cell.permissionId) {
      rowIds.push(cell.permissionId);
    }
  }
  return rowIds;
}

export function groupByResource<T extends MatrixPermission>(
  permissions: T[],
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const p of permissions) {
    const list = map.get(p.resource);
    if (list) {
      list.push(p);
    } else {
      map.set(p.resource, [p]);
    }
  }
  const sorted = new Map<string, T[]>();
  for (const resource of Array.from(map.keys()).sort()) {
    const list = map.get(resource);
    sorted.set(
      resource,
      (list ?? []).sort((a, b) => a.action.localeCompare(b.action)),
    );
  }
  return sorted;
}
