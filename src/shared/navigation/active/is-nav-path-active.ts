export type IsNavPathActiveOptions = {
  match?: 'exact' | 'prefix';
};

export function normalizeNavPathname(pathname: string): string {
  const withoutQuery = pathname.split('?')[0] ?? pathname;
  const withoutHash = withoutQuery.split('#')[0] ?? withoutQuery;
  if (withoutHash.length > 1 && withoutHash.endsWith('/')) {
    return withoutHash.slice(0, -1);
  }
  return withoutHash || '/';
}

/** Returns whether `pathname` should highlight the nav `href`. */
export function isNavPathActive(
  pathname: string,
  href: string,
  options?: IsNavPathActiveOptions,
): boolean {
  const current = normalizeNavPathname(pathname);
  const target = normalizeNavPathname(href);
  const match = options?.match ?? 'prefix';

  if (target === '/') {
    return current === '/';
  }

  if (match === 'exact') {
    return current === target;
  }

  return current === target || current.startsWith(`${target}/`);
}
