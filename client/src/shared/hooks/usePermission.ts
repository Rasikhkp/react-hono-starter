import { useAtomValue } from "jotai";
import { authAtom } from "@/shared/atoms/authAtom";

export function usePermission() {
  const auth = useAtomValue(authAtom);

  const permissions = auth?.permissions ?? [];
  const permissionNames = new Set(permissions);

  const hasPermission = (permission: string) => {
    return permissionNames.has(permission);
  };

  const hasAnyPermission = (...permissionsToCheck: string[]) => {
    return permissionsToCheck.some((permission) =>
      permissionNames.has(permission),
    );
  };

  return { hasPermission, hasAnyPermission, permissions };
}
