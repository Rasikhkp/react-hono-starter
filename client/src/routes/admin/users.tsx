import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useSetAtom } from "jotai";
import { deleteManyDialogOpenAtom } from "@/features/user/atoms/deleteManyDialogOpen";
import { selectedUsersAtom } from "@/features/user/atoms/selectedUsersAtom";
import { CreateUserDialog } from "@/features/user/components/CreateUserDialog";
import DeleteUserDialog from "@/features/user/components/DeleteUserDialog";
import DeleteUsersDialog from "@/features/user/components/DeleteUsersDialog";
import { EditUserDialog } from "@/features/user/components/EditUserDialog";
import { UserDetailDialog } from "@/features/user/components/UserDetailDialog";
import { buildFilterableUserColumns } from "@/features/user/lib/filterableUserColumn";
import { sortableUserColumn } from "@/features/user/lib/sortableUserColumn";
import { userColumns } from "@/features/user/lib/userColumns";
import type { User } from "@/features/user/types";
import { ServerDataTable } from "@/shared/components/data-table/ServerDataTable";
import { RequirePermission } from "@/shared/components/errors/RequirePermission";
import { toastManager } from "@/shared/components/ui/toast";
import { usePermission } from "@/shared/hooks/usePermission";
import { useServerTableSearch } from "@/shared/hooks/useServerTableSearch";
import { useUpdateBreadcrumbs } from "@/shared/hooks/useUpdateBreadcrumbs";
import { api } from "@/shared/lib/api";
import { toApiSearch } from "@/shared/lib/apiDateFilters";
import { parseSafeError } from "@/shared/lib/error";
import {
  parseColumnFilters,
  parseTableSearch,
} from "@/shared/lib/serverSearch";
import type { PaginatedResponse } from "@/shared/types/dataTable";

export const Route = createFileRoute("/admin/users")({
  validateSearch: parseTableSearch,
  component: RouteComponent,
});

const FILTER_KEYS = ["isActive", "isEmailVerified", "roles", "createdAt"];

function RouteComponent() {
  useUpdateBreadcrumbs([
    { name: "Home", url: "/admin" },
    { name: "User", url: "/admin/users" },
  ]);

  const { hasPermission } = usePermission();
  const setDeleteManyDialogOpen = useSetAtom(deleteManyDialogOpenAtom);
  const setSelectedUsers = useSetAtom(selectedUsersAtom);

  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const tableHandlers = useServerTableSearch(search, navigate);
  const columnFilters = parseColumnFilters(search, FILTER_KEYS);

  const filterOptionsQuery = useQuery({
    queryKey: ["users", "filters"],
    queryFn: () =>
      api
        .get("users/filters", { credentials: "include" })
        .json<{ data: { roles: { id: string; name: string }[] } | null }>(),
  });

  const query = useQuery({
    queryKey: ["users", search],
    queryFn: () =>
      api
        .get("users", {
          credentials: "include",
          searchParams: toApiSearch(
            search as Record<string, string | number | undefined>,
            ["createdAt"],
          ),
        })
        .json<{
          data: PaginatedResponse<User> | null;
          error: unknown | null;
        }>(),
    placeholderData: keepPreviousData,
  });

  if (query.isError) {
    toastManager.add({
      type: "error",
      description: parseSafeError(query.error).message,
      title: "Error occured",
    });
  }

  const result = query.data?.data;
  const filterOptions = filterOptionsQuery.data?.data ?? { roles: [] };

  return (
    <RequirePermission permission="users:read">
      <div>
        <div className="flex justify-between items-end mb-5">
          <div className="text-3xl font-bold">User Management</div>

          {hasPermission("users:create") && <CreateUserDialog />}
        </div>

        <ServerDataTable
          data={result?.data ?? []}
          searchPlaceholder="Search name or email..."
          isLoading={query.isLoading}
          isError={query.isError}
          columns={userColumns}
          pageCount={result?.pagination.totalPages ?? 0}
          totalRowCount={result?.pagination.total ?? 0}
          state={{
            pagination: {
              pageIndex: search.page - 1,
              pageSize: search.pageSize,
            },
            sorting: search.sort
              ? [{ id: search.sort, desc: search.order === "desc" }]
              : [],
            globalFilter: search.search ?? "",
            columnFilters,
          }}
          onPaginationChange={tableHandlers.onPaginationChange}
          onSortingChange={tableHandlers.onSortingChange}
          onGlobalFilterChange={tableHandlers.onGlobalFilterChange}
          onColumnFiltersChange={(updater) =>
            tableHandlers.onColumnFiltersChange(updater, FILTER_KEYS)
          }
          sortableColumns={sortableUserColumn}
          filterableColumns={buildFilterableUserColumns(filterOptions)}
          onDeleteMany={(users) => {
            setSelectedUsers(users as User[]);
            setDeleteManyDialogOpen(true);
          }}
        />

        <EditUserDialog />
        <DeleteUserDialog />
        <DeleteUsersDialog />
        <UserDetailDialog />
      </div>
    </RequirePermission>
  );
}
