import { describe, expect, it } from 'vitest';

import { useEntityBreadcrumbStore } from '@/shared/navigation/breadcrumb/entity-breadcrumb-store';

describe('entity breadcrumb store', () => {
  it('registers and clears a title by href', () => {
    const href = '/clients/abc';
    useEntityBreadcrumbStore.getState().setTitle(href, 'Acme S.A.');
    expect(useEntityBreadcrumbStore.getState().titlesByHref[href]).toBe('Acme S.A.');

    useEntityBreadcrumbStore.getState().clearTitle(href);
    expect(useEntityBreadcrumbStore.getState().titlesByHref[href]).toBeUndefined();
  });
});
