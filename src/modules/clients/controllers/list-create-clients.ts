import { NextResponse } from 'next/server';

import { mapClientError } from '@/modules/clients/controllers/map-client-error';
import {
  CreateClientSchema,
  ListClientsQuerySchema,
} from '@/modules/clients/schemas/client';
import { createClientService } from '@/modules/clients/services/create-client-service';
import { requireApiSession } from '@/shared/auth/require-api-session';
import { requireActorSession } from '@/shared/auth/with-actor-session';
import { parseListQuery } from '@/shared/pagination/parse-list-query';

export async function listClients(request: Request): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const query = parseListQuery(request, ListClientsQuerySchema);
  if (!query.ok) {
    return NextResponse.json({ error: query.issues }, { status: 400 });
  }

  try {
    const result = await createClientService().listPage(
      session.user.id,
      query.data,
    );
    return NextResponse.json(result);
  } catch (error) {
    return mapClientError(error);
  }
}

export async function createClient(request: Request): Promise<Response> {
  const actorSession = await requireActorSession();
  if (!actorSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body: unknown = await request.json();
  const parsed = CreateClientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
  }

  try {
    const client = await actorSession.run(() =>
      createClientService().create(actorSession.session.user.id, parsed.data),
    );
    return NextResponse.json({ client }, { status: 201 });
  } catch (error) {
    return mapClientError(error);
  }
}
