import { describe, expect, it } from 'vitest';

import { ApiError, parseJson } from '@/shared/api/parse-json';

describe('parseJson', () => {
  it('resolves with the parsed body on an ok response', async () => {
    const response = new Response(JSON.stringify({ data: [1, 2] }), {
      status: 200,
    });
    await expect(parseJson<{ data: number[] }>(response)).resolves.toEqual({
      data: [1, 2],
    });
  });

  it('throws the server error message on a non-ok response', async () => {
    const response = new Response(JSON.stringify({ error: 'Cliente no encontrado' }), {
      status: 404,
    });
    await expect(parseJson(response)).rejects.toThrow('Cliente no encontrado');
  });

  it('falls back to a generic message when the body has no error field', async () => {
    const response = new Response('not json', { status: 500 });
    await expect(parseJson(response)).rejects.toThrow('Error de red');
  });

  it('derives the message from the first ZodIssue and preserves all issues', async () => {
    const response = new Response(
      JSON.stringify({
        error: [
          { path: ['clientId'], message: 'Required' },
          { path: ['title'], message: 'Too short' },
        ],
      }),
      { status: 400 },
    );
    let caught: unknown;
    try {
      await parseJson(response);
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(ApiError);
    const apiError = caught as ApiError;
    expect(apiError.message).toBe('Required (+1 más)');
    expect(apiError.issues).toEqual([
      { path: ['clientId'], message: 'Required' },
      { path: ['title'], message: 'Too short' },
    ]);
    expect(apiError.status).toBe(400);
  });

  it('uses the single issue message when only one ZodIssue is present', async () => {
    const response = new Response(
      JSON.stringify({ error: [{ path: ['clientId'], message: 'Required' }] }),
      { status: 400 },
    );
    await expect(parseJson(response)).rejects.toThrow('Required');
  });

  it('falls back to a generic message for an empty error array', async () => {
    const response = new Response(JSON.stringify({ error: [] }), {
      status: 400,
    });
    await expect(parseJson(response)).rejects.toThrow('Error de red');
  });

  it('falls back to a generic message for a non-ZodIssue-shaped array', async () => {
    const response = new Response(JSON.stringify({ error: ['oops'] }), {
      status: 400,
    });
    await expect(parseJson(response)).rejects.toThrow('Error de red');
  });

  it('throws an ApiError that is still a valid Error instance', async () => {
    const response = new Response(JSON.stringify({ error: 'Cliente no encontrado' }), {
      status: 404,
    });
    let caught: unknown;
    try {
      await parseJson(response);
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(Error);
    expect(caught).toBeInstanceOf(ApiError);
    expect((caught as ApiError).status).toBe(404);
  });
});
