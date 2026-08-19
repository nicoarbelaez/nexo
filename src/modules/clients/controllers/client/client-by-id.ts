import { NextResponse } from 'next/server';

import { mapClientError } from '@/modules/clients/controllers/map-client-error';
import { requireApiSession } from '@/shared/auth/require-api-session';
import { requireActorSession } from '@/shared/auth/with-actor-session';
import { UpdateClientSchema } from '@/modules/clients/schemas/client';
import { createClientService } from '@/modules/clients/services/create-client-service';

type IdParams = { params: Promise<{ id: string }> };

export async function getClient(
  _request: Request,
  context: IdParams,
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const client = await createClientService().get(session.user.id, id);
    return NextResponse.json({ client });
  } catch (error) {
    return mapClientError(error);
  }
}

export async function updateClient(
  request: Request,
  context: IdParams,
): Promise<Response> {
  const actorSession = await requireActorSession();
  if (!actorSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const body: unknown = await request.json();
  const parsed = UpdateClientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
  }

  try {
    const client = await actorSession.run(() =>
      createClientService().update(actorSession.session.user.id, id, parsed.data),
    );
    return NextResponse.json({ client });
  } catch (error) {
    return mapClientError(error);
  }
}

export async function softDeleteClient(
  _request: Request,
  context: IdParams,
): Promise<Response> {
  const actorSession = await requireActorSession();
  if (!actorSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const client = await actorSession.run(() =>
      createClientService().softDelete(actorSession.session.user.id, id),
    );
    return NextResponse.json({ client });
  } catch (error) {
    return mapClientError(error);
  }
}

export async function restoreClient(
  _request: Request,
  context: IdParams,
): Promise<Response> {
  const actorSession = await requireActorSession();
  if (!actorSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const client = await actorSession.run(() =>
      createClientService().restore(actorSession.session.user.id, id),
    );
    return NextResponse.json({ client });
  } catch (error) {
    return mapClientError(error);
  }
}
