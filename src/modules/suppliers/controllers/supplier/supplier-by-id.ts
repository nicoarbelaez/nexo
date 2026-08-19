import { NextResponse } from 'next/server';

import { mapSupplierError } from '@/modules/suppliers/controllers/map-supplier-error';
import { UpdateSupplierSchema } from '@/modules/suppliers/schemas/supplier';
import { createSupplierService } from '@/modules/suppliers/services/create-supplier-service';
import { requireApiSession } from '@/shared/auth/require-api-session';
import { requireActorSession } from '@/shared/auth/with-actor-session';

type IdParams = { params: Promise<{ id: string }> };

export async function getSupplier(
  _request: Request,
  context: IdParams,
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const supplier = await createSupplierService().get(session.user.id, id);
    return NextResponse.json({ supplier });
  } catch (error) {
    return mapSupplierError(error);
  }
}

export async function updateSupplier(
  request: Request,
  context: IdParams,
): Promise<Response> {
  const actorSession = await requireActorSession();
  if (!actorSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const body: unknown = await request.json();
  const parsed = UpdateSupplierSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
  }

  try {
    const supplier = await actorSession.run(() =>
      createSupplierService().update(
        actorSession.session.user.id,
        id,
        parsed.data,
      ),
    );
    return NextResponse.json({ supplier });
  } catch (error) {
    return mapSupplierError(error);
  }
}

export async function softDeleteSupplier(
  _request: Request,
  context: IdParams,
): Promise<Response> {
  const actorSession = await requireActorSession();
  if (!actorSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const supplier = await actorSession.run(() =>
      createSupplierService().softDelete(actorSession.session.user.id, id),
    );
    return NextResponse.json({ supplier });
  } catch (error) {
    return mapSupplierError(error);
  }
}
