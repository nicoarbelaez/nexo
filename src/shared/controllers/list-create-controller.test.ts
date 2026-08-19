import { NextResponse } from 'next/server';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

vi.mock('@/shared/auth/require-api-session', () => ({
  requireApiSession: vi.fn(),
}));

vi.mock('@/shared/auth/with-actor-session', () => ({
  requireActorSession: vi.fn(),
}));

import { requireApiSession } from '@/shared/auth/require-api-session';
import { requireActorSession } from '@/shared/auth/with-actor-session';
import { createListCreateController } from '@/shared/controllers/list-create-controller';

const listQuerySchema = z.object({ search: z.string().optional() });
const createInputSchema = z.object({ name: z.string() });

function session(userId = 'user_1') {
  return { user: { id: userId } } as Awaited<ReturnType<typeof requireApiSession>>;
}

/** Runs `fn` with no wrapping — good enough for a unit test double. */
function actorSession(userId = 'user_1') {
  return {
    session: session(userId),
    actor: { userId },
    run: (fn: () => unknown) => fn(),
  } as unknown as Awaited<ReturnType<typeof requireActorSession>>;
}

function makeController(service: {
  listPage: (ownerUserId: string, query: { search?: string }) => Promise<unknown>;
  create: (ownerUserId: string, input: { name: string }) => Promise<unknown>;
}) {
  return createListCreateController({
    listQuerySchema,
    createInputSchema,
    service: () => service,
    mapError: (error) => NextResponse.json({ error: String(error) }, { status: 500 }),
    createResponseKey: 'thing',
  });
}

describe('createListCreateController', () => {
  it('list returns 401 when there is no session', async () => {
    vi.mocked(requireApiSession).mockResolvedValue(null);
    const { list } = makeController({ listPage: vi.fn(), create: vi.fn() });

    const res = await list(new Request('http://x/api/things'));

    expect(res.status).toBe(401);
  });

  it('create returns 401 when there is no actor session', async () => {
    vi.mocked(requireActorSession).mockResolvedValue(null);
    const { create } = makeController({ listPage: vi.fn(), create: vi.fn() });

    const res = await create(new Request('http://x/api/things', { method: 'POST' }));

    expect(res.status).toBe(401);
  });

  it('list parses the query, calls listPage with the owner id, and returns its result', async () => {
    vi.mocked(requireApiSession).mockResolvedValue(session());
    const listPage = vi.fn().mockResolvedValue({ data: [], meta: { total: 0 } });
    const { list } = makeController({ listPage, create: vi.fn() });

    const res = await list(new Request('http://x/api/things?search=acme'));

    expect(listPage).toHaveBeenCalledWith('user_1', { search: 'acme' });
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ data: [], meta: { total: 0 } });
  });

  it('list returns 400 with issues when the query fails validation', async () => {
    vi.mocked(requireApiSession).mockResolvedValue(session());
    const strictQuerySchema = z.object({ search: z.string() });
    const { list } = createListCreateController({
      listQuerySchema: strictQuerySchema,
      createInputSchema,
      service: () => ({ listPage: vi.fn(), create: vi.fn() }),
      mapError: vi.fn(),
      createResponseKey: 'thing',
    });

    const res = await list(new Request('http://x/api/things'));

    expect(res.status).toBe(400);
  });

  it('create runs inside the actor session, calls create with the owner id, and nests the result under createResponseKey', async () => {
    vi.mocked(requireActorSession).mockResolvedValue(actorSession());
    const create = vi.fn().mockResolvedValue({ id: 'thing_1', name: 'Acme' });
    const controller = makeController({ listPage: vi.fn(), create });

    const res = await controller.create(
      new Request('http://x/api/things', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Acme' }),
      }),
    );

    expect(create).toHaveBeenCalledWith('user_1', { name: 'Acme' });
    expect(res.status).toBe(201);
    await expect(res.json()).resolves.toEqual({
      thing: { id: 'thing_1', name: 'Acme' },
    });
  });

  it('create returns 400 when the body fails validation', async () => {
    vi.mocked(requireActorSession).mockResolvedValue(actorSession());
    const { create } = makeController({ listPage: vi.fn(), create: vi.fn() });

    const res = await create(
      new Request('http://x/api/things', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      }),
    );

    expect(res.status).toBe(400);
  });

  it('routes thrown service errors through mapError', async () => {
    vi.mocked(requireApiSession).mockResolvedValue(session());
    const mapError = vi.fn().mockReturnValue(NextResponse.json({ error: 'boom' }, { status: 409 }));
    const listPage = vi.fn().mockRejectedValue(new Error('conflict'));
    const { list } = createListCreateController({
      listQuerySchema,
      createInputSchema,
      service: () => ({ listPage, create: vi.fn() }),
      mapError,
      createResponseKey: 'thing',
    });

    const res = await list(new Request('http://x/api/things'));

    expect(mapError).toHaveBeenCalledWith(new Error('conflict'));
    expect(res.status).toBe(409);
  });
});
