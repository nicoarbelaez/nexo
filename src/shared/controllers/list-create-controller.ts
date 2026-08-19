import { NextResponse } from 'next/server';
import type { z } from 'zod';

import { requireApiSession } from '@/shared/auth/require-api-session';
import { requireActorSession } from '@/shared/auth/with-actor-session';
import { parseListQuery } from '@/shared/pagination/parse-list-query';

type ListCreateService<TListQuery, TListResult, TCreateInput, TCreateResult> = {
  listPage: (ownerUserId: string, query: TListQuery) => Promise<TListResult>;
  create: (ownerUserId: string, input: TCreateInput) => Promise<TCreateResult>;
};

type ListCreateControllerOptions<
  TListQuery,
  TListResult,
  TCreateInput,
  TCreateResult,
  TResponseKey extends string,
> = {
  listQuerySchema: z.ZodType<TListQuery>;
  createInputSchema: z.ZodType<TCreateInput>;
  service: () => ListCreateService<TListQuery, TListResult, TCreateInput, TCreateResult>;
  mapError: (error: unknown) => Response;
  /** Key the created entity is nested under in the create response body. */
  createResponseKey: TResponseKey;
};

/**
 * Session guard → parse → call service → map error, shared by every
 * module's bare `list`/`create` route controller pair. Each module supplies
 * its own schemas, service and error mapper; behavior (status codes, error
 * shapes) is identical to what was previously hand-rolled per module.
 */
export function createListCreateController<
  TListQuery,
  TListResult,
  TCreateInput,
  TCreateResult,
  TResponseKey extends string,
>({
  listQuerySchema,
  createInputSchema,
  service,
  mapError,
  createResponseKey,
}: ListCreateControllerOptions<
  TListQuery,
  TListResult,
  TCreateInput,
  TCreateResult,
  TResponseKey
>) {
  async function list(request: Request): Promise<Response> {
    const session = await requireApiSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const query = parseListQuery(request, listQuerySchema);
    if (!query.ok) {
      return NextResponse.json({ error: query.issues }, { status: 400 });
    }

    try {
      const result = await service().listPage(session.user.id, query.data);
      return NextResponse.json(result);
    } catch (error) {
      return mapError(error);
    }
  }

  async function create(request: Request): Promise<Response> {
    // `create()` writes an actor-audited row (`document`/`quote` for this
    // controller's only current caller, `quotes`) — MUST run inside an actor
    // context or `requireActorExtension` throws `MissingActorError`. `list()`
    // stays on the plain session guard: reads are not actor-gated.
    const actorSession = await requireActorSession();
    if (!actorSession) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: unknown = await request.json();
    const parsed = createInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
    }

    try {
      const entity = await actorSession.run(() =>
        service().create(actorSession.session.user.id, parsed.data),
      );
      return NextResponse.json(
        { [createResponseKey]: entity } as Record<TResponseKey, TCreateResult>,
        { status: 201 },
      );
    } catch (error) {
      return mapError(error);
    }
  }

  return { list, create };
}
