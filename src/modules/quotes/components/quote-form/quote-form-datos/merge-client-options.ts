export type ClientOption = {
  value: string;
  label: string;
};

export function mergeClientOptions(
  listed: ReadonlyArray<ClientOption>,
  locked?: ClientOption,
): ClientOption[] {
  if (!locked) return [...listed];
  if (listed.some((option) => option.value === locked.value)) {
    return [...listed];
  }
  return [locked, ...listed];
}
