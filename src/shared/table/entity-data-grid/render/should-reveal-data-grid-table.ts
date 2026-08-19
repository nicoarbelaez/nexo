export function shouldRevealDataGridTable(input: {
  isLoading: boolean;
  columnsSettled: boolean;
}): boolean {
  return !input.isLoading && input.columnsSettled;
}
