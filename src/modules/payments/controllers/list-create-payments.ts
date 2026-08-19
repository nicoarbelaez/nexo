import { NextResponse } from 'next/server';

import { mapPaymentError } from '@/modules/payments/controllers/map-payment-error';
import {
  CreatePaymentSchema,
  ListPaymentsQuerySchema,
} from '@/modules/payments/schemas/payment';
import { createPaymentService } from '@/modules/payments/services/create-payment-service';
import { requireApiSession } from '@/shared/auth/require-api-session';
import { requireActorSession } from '@/shared/auth/with-actor-session';
import { parseListQuery } from '@/shared/pagination/parse-list-query';

export async function listPayments(request: Request): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const query = parseListQuery(request, ListPaymentsQuerySchema);
  if (!query.ok) {
    return NextResponse.json({ error: query.issues }, { status: 400 });
  }

  try {
    const result = await createPaymentService().listPage(
      session.user.id,
      query.data,
    );
    return NextResponse.json(result);
  } catch (error) {
    return mapPaymentError(error);
  }
}

export async function createPayment(request: Request): Promise<Response> {
  const actorSession = await requireActorSession();
  if (!actorSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body: unknown = await request.json();
  const parsed = CreatePaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
  }

  try {
    const payment = await actorSession.run(() =>
      createPaymentService().create(actorSession.session.user.id, parsed.data),
    );
    return NextResponse.json({ payment }, { status: 201 });
  } catch (error) {
    return mapPaymentError(error);
  }
}
