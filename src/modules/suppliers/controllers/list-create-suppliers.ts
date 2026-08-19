import { NextResponse } from 'next/server';

import { mapSupplierError } from '@/modules/suppliers/controllers/map-supplier-error';
import {
  CreateSupplierSchema,
  ListSuppliersQuerySchema,
} from '@/modules/suppliers/schemas/supplier';
import { createSupplierService } from '@/modules/suppliers/services/create-supplier-service';
import { requireApiSession } from '@/shared/auth/require-api-session';
import { requireActorSession } from '@/shared/auth/with-actor-session';
import { parseListQuery } from '@/shared/pagination/parse-list-query';

export async function listSuppliers(request: Request): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const query = parseListQuery(request, ListSuppliersQuerySchema);
  if (!query.ok) {
    return NextResponse.json({ error: query.issues }, { status: 400 });
  }

  try {
    const result = await createSupplierService().listPage(
      session.user.id,
      query.data,
    );
    return NextResponse.json(result);
  } catch (error) {
    return mapSupplierError(error);
  }
}

export async function createSupplier(request: Request): Promise<Response> {
  const actorSession = await requireActorSession();
  if (!actorSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body: unknown = await request.json();
  const parsed = CreateSupplierSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
  }

  try {
    const supplier = await actorSession.run(() =>
      createSupplierService().create(actorSession.session.user.id, parsed.data),
    );
    return NextResponse.json({ supplier }, { status: 201 });
  } catch (error) {
    return mapSupplierError(error);
  }
}
