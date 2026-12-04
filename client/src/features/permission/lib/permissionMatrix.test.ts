import { describe, expect, it } from "vitest";
import {
  buildActionColumns,
  buildRows,
  groupByResource,
  isRowAllChecked,
  isRowIndeterminate,
  type MatrixPermission,
  type MatrixRow,
  rowActionCount,
  rowGrantedActions,
  toggleGranted,
  toggleRow,
} from "./permissionMatrix";

function findRow(rows: MatrixRow[], resource: string): MatrixRow {
  const row = rows.find((r) => r.resource === resource);
  if (!row) throw new Error(`Missing row for resource "${resource}"`);
  return row;
}

const permissions: MatrixPermission[] = [
  { name: "p1", resource: "users", action: "read" },
  { name: "p2", resource: "users", action: "create" },
  { name: "p3", resource: "users", action: "update" },
  { name: "p4", resource: "roles", action: "read" },
  { name: "p5", resource: "roles", action: "archive" },
];

describe("permissionMatrix", () => {
  it("orders CRUD actions first", () => {
    expect(buildActionColumns(permissions)).toEqual([
      "read",
      "create",
      "update",
      "archive",
    ]);
  });

  it("builds one row per resource with missing action cells", () => {
    const columns = buildActionColumns(permissions);
    const rows = buildRows(permissions, columns);

    expect(rows.map((row) => row.resource)).toEqual(["roles", "users"]);

    const users = findRow(rows, "users");
    expect(users.cells.map((cell) => cell.action)).toEqual([
      "read",
      "create",
      "update",
      "archive",
    ]);
    expect(users.cells[3]).toEqual({
      action: "archive",
      exists: false,
      name: null,
    });
  });

  it("toggles a single permission", () => {
    const granted = new Set<string>();
    expect(toggleGranted(granted, "p1")).toEqual(new Set(["p1"]));
    expect(toggleGranted(new Set(["p1"]), "p1")).toEqual(new Set());
  });

  it("toggles a whole resource row", () => {
    const columns = buildActionColumns(permissions);
    const users = findRow(buildRows(permissions, columns), "users");

    expect(toggleRow(new Set(), users, true)).toEqual(
      new Set(["p1", "p2", "p3"]),
    );
    expect(toggleRow(new Set(["p1", "p2", "p3", "p4"]), users, false)).toEqual(
      new Set(["p4"]),
    );
  });

  it("reports row selection state", () => {
    const columns = buildActionColumns(permissions);
    const users = findRow(buildRows(permissions, columns), "users");

    expect(isRowAllChecked(users, new Set(["p1", "p2", "p3"]))).toBe(true);
    expect(isRowIndeterminate(users, new Set(["p1"]))).toBe(true);
    expect(isRowIndeterminate(users, new Set())).toBe(false);
    expect(rowActionCount(users, new Set(["p1", "p2"]))).toBe(2);
    expect(rowGrantedActions(users, new Set(["p1", "p3"]))).toEqual([
      "read",
      "update",
    ]);
  });

  it("groups permissions by resource and action", () => {
    const grouped = groupByResource(permissions);
    expect(Array.from(grouped.keys())).toEqual(["roles", "users"]);
    expect(grouped.get("roles")?.map((p) => p.action)).toEqual([
      "archive",
      "read",
    ]);
  });
});
