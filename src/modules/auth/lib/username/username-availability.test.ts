import { describe, expect, it, vi } from 'vitest';

import { resolveUsernameAvailabilityError } from '@/modules/auth/lib/username/username-availability';

describe('resolveUsernameAvailabilityError', () => {
  it('skips the network when the username format is invalid', async () => {
    const check = vi.fn();
    await expect(resolveUsernameAvailabilityError('ab', check)).resolves.toBeUndefined();
    expect(check).not.toHaveBeenCalled();
  });

  it('returns undefined when the username is available', async () => {
    const check = vi.fn().mockResolvedValue(true);
    await expect(resolveUsernameAvailabilityError('ada_lovelace', check)).resolves.toBeUndefined();
    expect(check).toHaveBeenCalledWith('ada_lovelace');
  });

  it('returns a Spanish error when the username is taken', async () => {
    const check = vi.fn().mockResolvedValue(false);
    await expect(resolveUsernameAvailabilityError('Ada_Lovelace', check)).resolves.toBe(
      'Ese usuario ya está en uso. Prueba otro.',
    );
    expect(check).toHaveBeenCalledWith('ada_lovelace');
  });

  it('normalizes before checking availability', async () => {
    const check = vi.fn().mockResolvedValue(true);
    await resolveUsernameAvailabilityError('  Cool.User  ', check);
    expect(check).toHaveBeenCalledWith('cool.user');
  });
});
