import type { Role } from "../types";
import { RoleCardActions } from "./RoleCardActions";

function countPhrase(count: number, singular: string) {
  return `${count} ${count === 1 ? singular : `${singular}s`}`;
}

export function RoleCard({ role }: { role: Role }) {
  const preview = role.permissions.slice(0, 4);
  const remaining = role.permissions.length - preview.length;

  return (
    <div className="rounded-xl border bg-background p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 truncate font-semibold">{role.name}</div>
        <RoleCardActions role={role} />
      </div>
      <p className="mt-3 line-clamp-2 min-h-10 text-sm text-muted-foreground">
        {role.description || "No description"}
      </p>
      <div className="mt-3 text-xs text-muted-foreground">
        {countPhrase(role.memberCount, "member")} ·{" "}
        {countPhrase(role.permissions.length, "permission")}
      </div>
      {preview.length === 0 ? (
        <div className="mt-3 text-xs text-muted-foreground">No permissions</div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {preview.map((permission) => (
            <span
              key={permission.name}
              className="rounded-md bg-muted px-1.5 py-0.5 text-xs"
            >
              {permission.name}
            </span>
          ))}
          {remaining > 0 && (
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
              +{remaining} more
            </span>
          )}
        </div>
      )}
    </div>
  );
}
