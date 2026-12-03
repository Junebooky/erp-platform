export type ShellItem = {
  id: string;
  label: string;
  href: string;
  icon: "home" | "palette" | "blocks" | "list" | "calendar" | "settings";
};

export type ShellGroup = {
  id: string;
  label: string;
  items: readonly ShellItem[];
};

// Presentation only. The caller supplies already-authorized destinations.
export function visibleShellGroups(groups: readonly ShellGroup[]) {
  return groups.filter((group) => group.items.length > 0);
}

export function activeShellItem(groups: readonly ShellGroup[], href: string) {
  return groups
    .flatMap((group) => group.items)
    .find((item) => item.href === href);
}
