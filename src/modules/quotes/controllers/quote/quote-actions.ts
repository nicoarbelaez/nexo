import { NextResponse } from 'next/server';

import { requireApiSession } from '@/shared/auth/require-api-session';
import { mapQuoteError } from '@/modules/quotes/controllers/map-quote-error';
import { TransitionQuoteStatusSchema } from '@/modules/quotes/schemas/quote';
import { createQuoteService } from '@/modules/quotes/services/create-quote-service';

type IdParams = { params: Promise<{ id: string }> };

export async function transitionQuoteStatus(
  request: Request,
  context: IdParams,
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const body: unknown = await request.json();
  const parsed = TransitionQuoteStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
  }

  try {
    const quote = await createQuoteService().transitionStatus(
      session.user.id,
      id,
      parsed.data.status,
    );
    return NextResponse.json({ quote });
  } catch (error) {
    return mapQuoteError(error);
  }
}

export async function duplicateQuote(
  _request: Request,
  context: IdParams,
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const quote = await createQuoteService().duplicate(session.user.id, id);
    return NextResponse.json({ quote }, { status: 201 });
  } catch (error) {
    return mapQuoteError(error);
  }
}

export async function createQuoteVersion(
  _request: Request,
  context: IdParams,
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const quote = await createQuoteService().createVersion(session.user.id, id);
    return NextResponse.json({ quote }, { status: 201 });
  } catch (error) {
    return mapQuoteError(error);
  }
}

export async function restoreQuote(
  _request: Request,
  context: IdParams,
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const quote = await createQuoteService().restore(session.user.id, id);
    return NextResponse.json({ quote });
  } catch (error) {
    return mapQuoteError(error);
  }
}

export async function applyQuoteTemplate(
  request: Request,
  context: IdParams,
): Promise<Response> {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const body: unknown = await request.json();
  const templateId =
    typeof body === 'object' &&
    body &&
    'templateId' in body &&
    typeof (body as { templateId: unknown }).templateId === 'string'
      ? (body as { templateId: string }).templateId
      : null;

  if (!templateId) {
    return NextResponse.json(
      { error: 'templateId es obligatorio' },
      { status: 400 },
    );
  }

  try {
    const quote = await createQuoteService().applyTemplate(
      session.user.id,
      id,
      templateId,
    );
    return NextResponse.json({ quote });
  } catch (error) {
    return mapQuoteError(error);
  }
}
