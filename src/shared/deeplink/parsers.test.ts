import { describe, expect, it } from 'vitest';
import { createLoader } from 'nuqs/server';

import {
  createListQueryParsers,
  createOpenFlagParser,
  createTabParser,
} from '@/shared/deeplink/parsers';

const TABS = ['all', 'draft', 'sent'] as const;

describe('createTabParser', () => {
  const parser = createTabParser(TABS, 'all');

  it('parses a known tab', () => {
    expect(parser.parse('sent')).toBe('sent');
  });

  it('rejects an unknown tab', () => {
    expect(parser.parse('nope')).toBeNull();
  });
});

describe('deeplink loaders (tabs + overlay on the same view)', () => {
  const load = createLoader({
    tab: createTabParser(TABS, 'all'),
    edit: createOpenFlagParser(),
  });

  it('defaults both keys when the query is empty', () => {
    expect(load('')).toEqual({ tab: 'all', edit: false });
  });

  it('reads a tab without opening the overlay', () => {
    expect(load('?tab=draft')).toEqual({ tab: 'draft', edit: false });
  });

  it('falls back to the default tab for invalid values', () => {
    expect(load('?tab=unknown')).toEqual({ tab: 'all', edit: false });
  });

  it('keeps tab and overlay independent', () => {
    expect(load('?tab=sent&edit=true')).toEqual({ tab: 'sent', edit: true });
  });
});

describe('createListQueryParsers', () => {
  const parsers = createListQueryParsers(['createdAt', 'displayName'], 'createdAt');
  const load = createLoader(parsers);

  it('falls back to the shared list defaults on an empty query string', () => {
    expect(load('')).toEqual({
      page: 1,
      perPage: 20,
      sort: 'createdAt',
      order: 'desc',
      search: '',
      searchOp: 'contains',
      phone: '',
      phoneOp: 'contains',
      taxId: '',
      taxIdOp: 'contains',
      status: '',
      statusOp: 'is',
      createdFrom: '',
      createdTo: '',
    });
  });

  it('reads a full list query from the URL', () => {
    expect(load('?page=3&perPage=50&sort=displayName&order=asc&search=acme')).toEqual({
      page: 3,
      perPage: 50,
      sort: 'displayName',
      order: 'asc',
      search: 'acme',
      searchOp: 'contains',
      phone: '',
      phoneOp: 'contains',
      taxId: '',
      taxIdOp: 'contains',
      status: '',
      statusOp: 'is',
      createdFrom: '',
      createdTo: '',
    });
  });

  it('reads the notContains/isNot operators from the URL (regression: operator was previously dropped)', () => {
    expect(load('?phoneOp=notContains&taxIdOp=notContains&statusOp=isNot')).toMatchObject({
      phoneOp: 'notContains',
      taxIdOp: 'notContains',
      statusOp: 'isNot',
    });
  });

  it('falls back to the default operator for an unimplemented operator value', () => {
    expect(load('?statusOp=isAnyOf').statusOp).toBe('is');
    expect(load('?phoneOp=startsWith').phoneOp).toBe('contains');
  });

  it('rejects a sort field outside the allowlist', () => {
    expect(load('?sort=passwordHash').sort).toBe('createdAt');
  });

  it('rejects an unknown order', () => {
    expect(load('?order=sideways').order).toBe('desc');
  });
});
