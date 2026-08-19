'use client';

import { useEffect } from 'react';

import { useEntityBreadcrumbStore } from '@/shared/navigation/breadcrumb/entity-breadcrumb-store';

/** Registers a record title for breadcrumbs. Clear on unmount. */
export function useEntityBreadcrumb(href: string | null, title: string | null) {
  const setTitle = useEntityBreadcrumbStore((state) => state.setTitle);
  const clearTitle = useEntityBreadcrumbStore((state) => state.clearTitle);

  useEffect(() => {
    if (!href || !title) return;
    setTitle(href, title);
    return () => clearTitle(href);
  }, [href, title, setTitle, clearTitle]);
}
