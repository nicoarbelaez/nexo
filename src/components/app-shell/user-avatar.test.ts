import { describe, expect, it } from 'vitest';

import { getUserInitials } from '@/components/app-shell/user-avatar';

describe('getUserInitials', () => {
  it('uses the first letter of up to two name parts', () => {
    expect(getUserInitials('Juanito Perez Gomez')).toBe('JP');
    expect(getUserInitials('Ada')).toBe('A');
  });

  it('returns empty for blank names', () => {
    expect(getUserInitials('')).toBe('');
    expect(getUserInitials('   ')).toBe('');
  });
});
