import { describe, expect, it, vi } from 'vitest';

import { createErrorMapper } from '@/shared/controllers/create-error-mapper';

class NotFoundError extends Error {}
class ConflictError extends Error {}
class ValidationError extends Error {}

describe('createErrorMapper', () => {
  const mapError = createErrorMapper(
    [
      [NotFoundError, 404],
      [ConflictError, 409],
      [ValidationError, 400],
    ],
    'things',
  );

  it('maps a NotFoundError to 404 with the error message', async () => {
    const res = mapError(new NotFoundError('missing'));
    expect(res.status).toBe(404);
    await expect(res.json()).resolves.toEqual({ error: 'missing' });
  });

  it('maps a ConflictError to 409', async () => {
    const res = mapError(new ConflictError('busy'));
    expect(res.status).toBe(409);
    await expect(res.json()).resolves.toEqual({ error: 'busy' });
  });

  it('maps a ValidationError to 400', async () => {
    const res = mapError(new ValidationError('bad input'));
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({ error: 'bad input' });
  });

  it('logs and returns a generic 500 for an unmapped error', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = mapError(new Error('boom'));
    expect(res.status).toBe(500);
    await expect(res.json()).resolves.toEqual({ error: 'Internal server error' });
    expect(errorSpy).toHaveBeenCalledWith('[things]', expect.any(Error));
    errorSpy.mockRestore();
  });
});
