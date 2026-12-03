import { expect, it } from "vitest";
import {
  activeShellItem,
  visibleShellGroups,
} from "../../packages/ui-components/src/shell-navigation";
import type { ShellGroup } from "../../packages/ui-components/src/shell-navigation";

const groups: ShellGroup[] = [
  { id: "empty", label: "빈 그룹", items: [] },
  {
    id: "work",
    label: "업무",
    items: [{ id: "home", label: "홈", href: "/home", icon: "home" }],
  },
];

it("removes empty menu groups without changing supplied items", () => {
  expect(visibleShellGroups(groups)).toEqual([groups[1]]);
  expect(groups).toHaveLength(2);
});

it("matches exact active destinations and never invents menu entries", () => {
  expect(activeShellItem(groups, "/home")?.id).toBe("home");
  expect(activeShellItem(groups, "/home/other")).toBeUndefined();
  expect(activeShellItem(groups, "/admin")).toBeUndefined();
});
