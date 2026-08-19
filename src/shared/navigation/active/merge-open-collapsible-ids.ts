/** Merges manually opened collapsibles with ones required by the active route. */
export function mergeOpenCollapsibleIds(
  userOpenIds: string[],
  requiredOpenIds: string[],
): string[] {
  return [...new Set([...userOpenIds, ...requiredOpenIds])];
}
