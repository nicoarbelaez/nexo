import { NextResponse } from 'next/server';

import { requireApiSession } from '@/shared/auth/require-api-session';
import { mapQuoteError } from '@/modules/quotes/controllers/map-quote-error';
import { UpdateQuoteSchema } from '@/modules/quotes/schemas/quote';
import { createQuoteService } from '@/modules/quotes/services/create-quote-service';

type IdParams = { params: Promise<{ id: string }> };

export async function getQuote(
  _request: Request,
  context: IdParams,
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const quote = await createQuoteService().get(session.user.id, id);
    return NextResponse.json({ quote });
  } catch (error) {
    return mapQuoteError(error);
  }
}

export async function updateQuote(
  request: Request,
  context: IdParams,
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const body: unknown = await request.json();
  const parsed = UpdateQuoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
  }

  try {
    const quote = await createQuoteService().update(
      session.user.id,
      id,
      parsed.data,
    );
    return NextResponse.json({ quote });
  } catch (error) {
    return mapQuoteError(error);
  }
}

export async function softDeleteQuote(
  _request: Request,
  context: IdParams,
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const quote = await createQuoteService().softDelete(session.user.id, id);
    return NextResponse.json({ quote });
  } catch (error) {
    return mapQuoteError(error);
  }
}
