import { NextResponse } from 'next/server';

import { mapClientError } from '@/modules/clients/controllers/map-client-error';
import { requireActorSession } from '@/shared/auth/with-actor-session';
import { createClientService } from '@/modules/clients/services/create-client-service';

type IdParams = { params: Promise<{ id: string }> };

export async function uploadClientLogo(
  request: Request,
  context: IdParams,
): Promise<Response> {
  const actorSession = await requireActorSession();
  if (!actorSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const form = await request.formData();
  const file = form.get('file');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Archivo requerido' }, { status: 400 });
  }

  const buffer = new Uint8Array(await file.arrayBuffer());

  try {
    const client = await actorSession.run(() =>
      createClientService().uploadLogo({
        ownerUserId: actorSession.session.user.id,
        clientId: id,
        body: buffer,
        contentType: file.type || 'application/octet-stream',
      }),
    );
    return NextResponse.json({ client });
  } catch (error) {
    return mapClientError(error);
  }
}

export async function deleteClientLogo(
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
      createClientService().removeLogo(actorSession.session.user.id, id),
    );
    return NextResponse.json({ client });
  } catch (error) {
    return mapClientError(error);
  }
}
