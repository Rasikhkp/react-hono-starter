import { createFileRoute } from "@tanstack/react-router";
import { useUpdateBreadcrumbs } from "@/shared/hooks/useUpdateBreadcrumbs";

export const Route = createFileRoute("/admin/")({
  component: RouteComponent,
});

function RouteComponent() {
  useUpdateBreadcrumbs([{ name: "Home", url: "/admin" }]);

  return null;
}
