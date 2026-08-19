import { NextResponse } from 'next/server';

import { mapPaymentError } from '@/modules/payments/controllers/map-payment-error';
import { CreatePaymentAllocationSchema } from '@/modules/payments/schemas/payment';
import { createPaymentService } from '@/modules/payments/services/create-payment-service';
import { requireActorSession } from '@/shared/auth/with-actor-session';

type IdParams = { params: Promise<{ id: string }> };

export async function createPaymentAllocation(
  request: Request,
  context: IdParams,
): Promise<Response> {
  const actorSession = await requireActorSession();
  if (!actorSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const body: unknown = await request.json();
  const parsed = CreatePaymentAllocationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
  }

  try {
    const payment = await actorSession.run(() =>
      createPaymentService().allocate(
        actorSession.session.user.id,
        id,
        parsed.data,
      ),
    );
    return NextResponse.json({ payment }, { status: 201 });
  } catch (error) {
    return mapPaymentError(error);
  }
}
