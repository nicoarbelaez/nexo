export function isListZeroState(input: {
  isError: boolean;
  isFetching: boolean;
  isPlaceholderData: boolean;
  total: number;
  hasCommittedFilters: boolean;
}): boolean {
  if (input.isError) return false;
  if (input.isFetching || input.isPlaceholderData) return false;
  if (input.total > 0) return false;
  if (input.hasCommittedFilters) return false;
  return true;
}
