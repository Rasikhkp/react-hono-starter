import type { FilterableColumn } from "@/shared/types/dataTable";

type FilterOptionList = { id: string; name: string };

export function buildFilterableUserColumns(options: {
  roles: FilterOptionList[];
}): FilterableColumn[] {
  return [
    {
      id: "isActive",
      label: "Status",
      type: "checkbox",
      multiple: true,
      options: [
        { label: "Active", value: 1 },
        { label: "Inactive", value: 0 },
      ],
    },
    {
      id: "isEmailVerified",
      label: "Verification",
      type: "checkbox",
      multiple: true,
      options: [
        { label: "Verified", value: 1 },
        { label: "Unverified", value: 0 },
      ],
    },
    {
      id: "roles",
      label: "Roles",
      type: "multi-search",
      multiple: true,
      options: options.roles.map((role) => ({
        label: role.name,
        value: role.id,
      })),
    },
    {
      id: "createdAt",
      label: "Joined",
      type: "date-range",
      multiple: false,
    },
  ];
}
