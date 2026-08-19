import { NextResponse } from 'next/server';

import { mapIssuerError } from '@/modules/issuers/controllers/map-issuer-error';
import { UpdateIssuerSchema } from '@/modules/issuers/schemas/issuer/issuer-schema';
import { createIssuerService } from '@/modules/issuers/services/issuer/issuer-service';
import { requireApiSession } from '@/shared/auth/require-api-session';
import { requireActorSession } from '@/shared/auth/with-actor-session';

type IdParams = { params: Promise<{ id: string }> };

export async function getIssuer(
  _request: Request,
  context: IdParams,
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const issuer = await createIssuerService().get(id);
    return NextResponse.json({ issuer });
  } catch (error) {
    return mapIssuerError(error);
  }
}

export async function updateIssuer(
  request: Request,
  context: IdParams,
): Promise<Response> {
  const actorSession = await requireActorSession();
  if (!actorSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const body: unknown = await request.json();
  const parsed = UpdateIssuerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
  }

  try {
    const issuer = await actorSession.run(() =>
      createIssuerService().update(id, parsed.data),
    );
    return NextResponse.json({ issuer });
  } catch (error) {
    return mapIssuerError(error);
  }
}
