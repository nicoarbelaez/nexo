import { describe, expect, it } from 'vitest';

import {
  clientInitials,
  clientStatusLabel,
  parseClientListStatus,
  statusToApiQuery,
  toClientsListApiQuery,
} from '@/modules/clients/lib/client-ui-helpers';

describe('client-ui-helpers', () => {
  it('maps list tabs to API status', () => {
    expect(statusToApiQuery('active')).toBe('active');
    expect(statusToApiQuery('archived')).toBe('archived');
    expect(statusToApiQuery('all')).toBeUndefined();
    expect(parseClientListStatus('prospect')).toBe('prospect');
    expect(parseClientListStatus('nope')).toBeUndefined();
  });

  it('builds the list query key payload from tab + URL chips', () => {
    expect(
      toClientsListApiQuery('active', { status: '', search: 'QA' }),
    ).toEqual({ status: 'active', search: 'QA' });
    expect(
      toClientsListApiQuery('all', { status: 'prospect', search: '' }),
    ).toEqual({ status: 'prospect', search: '' });
  });

  it('labels statuses in Spanish', () => {
    expect(clientStatusLabel('prospect')).toBe('Prospecto');
    expect(clientStatusLabel('active')).toBe('Activo');
    expect(clientStatusLabel('archived')).toBe('Archivado');
  });

  it('builds initials from display name', () => {
    expect(clientInitials('Alisher Jackson')).toBe('AJ');
    expect(clientInitials('Nexo')).toBe('NE');
  });
});
