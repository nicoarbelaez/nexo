import type { Prisma } from '@/generated/prisma';
import {
  DEFAULT_TEXT_OPERATOR,
  type TextFilterOperator,
} from '@/shared/table/entity-data-grid/query/filter-operator';

function parseSearchAsInt(search: string): number | null {
  const trimmed = search.trim();
  if (!/^-?\d+$/.test(trimmed)) return null;
  return Number.parseInt(trimmed, 10);
}

export function buildDocumentSearchWhere(
  search: string | undefined,
  operator: TextFilterOperator = DEFAULT_TEXT_OPERATOR,
): Prisma.DocumentWhereInput {
  if (!search) return {};

  const asNumber = parseSearchAsInt(search);

  if (operator === 'notContains') {
    return {
      AND: [
        { NOT: { title: { contains: search, mode: 'insensitive' } } },
        {
          NOT: {
            client: {
              displayName: { contains: search, mode: 'insensitive' },
            },
          },
        },
        ...(asNumber === null ? [] : [{ NOT: { number: asNumber } }]),
      ],
    };
  }

  return {
    OR: [
      { title: { contains: search, mode: 'insensitive' } },
      { client: { displayName: { contains: search, mode: 'insensitive' } } },
      ...(asNumber === null ? [] : [{ number: asNumber }]),
    ],
  };
}
