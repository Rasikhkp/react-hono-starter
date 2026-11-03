import { atomWithStorage } from "jotai/utils";

export const expandLayoutAtom = atomWithStorage<"true" | "false">(
  "expandLayout",
  "false",
  undefined,
  { getOnInit: true },
);
