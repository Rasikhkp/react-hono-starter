import { useAtomValue } from "jotai";
import type { ReactNode } from "react";
import { authAtom } from "@/shared/atoms/authAtom";
import { ErrorPage } from "@/shared/components/errors/ErrorPage";

type RequirePermissionProps = {
  permission: string | string[];
  children: ReactNode;
};

export function RequirePermission({
  permission,
  children,
}: RequirePermissionProps) {
  const auth = useAtomValue(authAtom);

  const allowed = Array.isArray(permission)
    ? permission.some((p) => auth?.permissions?.includes(p))
    : auth?.permissions?.includes(permission);

  if (!allowed) {
    return (
      <ErrorPage
        code="403"
        title="Not authorized"
        description="You do not have permission to access this page."
      />
    );
  }

  return children;
}
