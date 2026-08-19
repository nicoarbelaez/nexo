export function buildCreatedAtRangeWhere(input: {
  createdFrom?: string;
  createdTo?: string;
}): { createdAt: { gte?: Date; lte?: Date } } | Record<string, never> {
  const from = input.createdFrom?.trim();
  const to = input.createdTo?.trim();
  if (!from && !to) return {};

  return {
    createdAt: {
      ...(from ? { gte: new Date(`${from}T00:00:00.000Z`) } : {}),
      ...(to ? { lte: new Date(`${to}T23:59:59.999Z`) } : {}),
    },
  };
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}
