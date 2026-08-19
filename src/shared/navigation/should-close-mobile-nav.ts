export type ShouldCloseMobileNavInput = {
  open: boolean;
  previousPathname: string;
  nextPathname: string;
};

function normalizePathname(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname || '/';
}

/** Whether a mobile drawer should close after a client-side navigation. */
export function shouldCloseMobileNav(input: ShouldCloseMobileNavInput): boolean {
  if (!input.open) return false;
  return normalizePathname(input.previousPathname) !== normalizePathname(input.nextPathname);
}
