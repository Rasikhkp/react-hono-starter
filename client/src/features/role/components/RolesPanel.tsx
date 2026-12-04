import { Skeleton } from "@/shared/components/ui/skeleton";
import type { Role } from "../types";
import { RoleCard } from "./RoleCard";

type RolesPanelProps = {
  roles: Role[];
  isLoading: boolean;
  isError: boolean;
};

function RolesPanelSkeleton() {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      aria-hidden="true"
    >
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="rounded-xl border bg-background p-4">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-2/3" />
          <Skeleton className="mt-4 h-3 w-36" />
          <div className="mt-3 flex gap-1.5">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-5 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RolesPanel({ roles, isLoading, isError }: RolesPanelProps) {
  if (isLoading) {
    return <RolesPanelSkeleton />;
  }

  if (isError) {
    return <div className="text-destructive">Failed to load roles.</div>;
  }

  if (roles.length === 0) {
    return (
      <div className="rounded-xl border border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
        No roles yet.
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {roles.map((role) => (
        <RoleCard key={role.id} role={role} />
      ))}
    </div>
  );
}
