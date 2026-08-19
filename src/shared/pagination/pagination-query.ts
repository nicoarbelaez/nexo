export function toPrismaPage(query: { page: number; perPage: number }): {
  skip: number;
  take: number;
} {
  return {
    skip: (query.page - 1) * query.perPage,
    take: query.perPage,
  };
}

export function buildOrderBy<TSort extends string>(
  query: { sort?: TSort; order?: 'asc' | 'desc' },
  options: { allowed: readonly TSort[]; fallback: TSort },
): Record<string, 'asc' | 'desc'> {
  const field = query.sort && options.allowed.includes(query.sort) ? query.sort : options.fallback;
  return { [field]: query.order ?? 'desc' };
}
