import type { Issuer as PrismaIssuer } from '@/generated/prisma';
import type {
  CreateIssuerInput,
  UpdateIssuerInput,
} from '@/modules/issuers/schemas/issuer/issuer-schema';
import { parseJson } from '@/shared/api/parse-json';

/** `NextResponse.json` serializes `Date` fields to ISO strings on the wire. */
export type Issuer = Omit<PrismaIssuer, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
};

export const issuersQueryKeys = {
  all: ['issuers'] as const,
  list: () => ['issuers', 'list'] as const,
  detail: (id: string) => ['issuers', 'detail', id] as const,
};

export async function fetchIssuers(): Promise<Issuer[]> {
  const response = await fetch('/api/issuers');
  const data = await parseJson<{ data: Issuer[] }>(response);
  return data.data;
}

export async function createIssuerApi(input: CreateIssuerInput): Promise<Issuer> {
  const response = await fetch('/api/issuers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ issuer: Issuer }>(response);
  return data.issuer;
}

export async function updateIssuerApi(
  id: string,
  input: UpdateIssuerInput,
): Promise<Issuer> {
  const response = await fetch(`/api/issuers/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ issuer: Issuer }>(response);
  return data.issuer;
}
