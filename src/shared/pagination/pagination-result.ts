export type PaginationMeta = {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  counts?: Record<string, number>;
};

export type PaginatedResult<T> = {
  data: T[];
  meta: PaginationMeta;
};

export function buildPaginatedResult<T>(
  rows: T[],
  total: number,
  query: { page: number; perPage: number },
  extraMeta?: { counts?: Record<string, number> },
): PaginatedResult<T> {
  const { page, perPage } = query;
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return {
    data: rows,
    meta: {
      page,
      perPage,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
      ...extraMeta,
    },
  };
}
