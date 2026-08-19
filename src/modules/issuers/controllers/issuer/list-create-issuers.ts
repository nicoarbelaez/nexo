import { NextResponse } from 'next/server';

import { mapIssuerError } from '@/modules/issuers/controllers/map-issuer-error';
import { CreateIssuerSchema } from '@/modules/issuers/schemas/issuer/issuer-schema';
import { createIssuerService } from '@/modules/issuers/services/issuer/issuer-service';
import { requireApiSession } from '@/shared/auth/require-api-session';
import { requireActorSession } from '@/shared/auth/with-actor-session';

export async function listIssuers(_request: Request): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const issuers = await createIssuerService().list();
  return NextResponse.json({ data: issuers });
}

export async function createIssuer(request: Request): Promise<Response> {
  const actorSession = await requireActorSession();
  if (!actorSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body: unknown = await request.json();
  const parsed = CreateIssuerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
  }

  try {
    const issuer = await actorSession.run(() =>
      createIssuerService().create(parsed.data),
    );
    return NextResponse.json({ issuer }, { status: 201 });
  } catch (error) {
    return mapIssuerError(error);
  }
}
