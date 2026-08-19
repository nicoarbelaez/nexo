import { NextResponse } from 'next/server';

import { mapPaymentError } from '@/modules/payments/controllers/map-payment-error';
import { createPaymentService } from '@/modules/payments/services/create-payment-service';
import { requireApiSession } from '@/shared/auth/require-api-session';

type IdParams = { params: Promise<{ id: string }> };

export async function getPayment(
  _request: Request,
  context: IdParams,
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const payment = await createPaymentService().get(session.user.id, id);
    return NextResponse.json({ payment });
  } catch (error) {
    return mapPaymentError(error);
  }
}
