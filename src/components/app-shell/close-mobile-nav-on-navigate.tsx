'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

import { useSidebar } from '@/components/ui/sidebar';
import { shouldCloseMobileNav } from '@/shared/navigation/should-close-mobile-nav';

/** Closes the mobile drawer after client-side navigations. */
export function CloseMobileNavOnNavigate() {
  const pathname = usePathname();
  const { openMobile, setOpenMobile } = useSidebar();
  const previousPathnameRef = useRef(pathname);

  useEffect(() => {
    const previousPathname = previousPathnameRef.current;
    previousPathnameRef.current = pathname;

    if (
      shouldCloseMobileNav({
        open: openMobile,
        previousPathname,
        nextPathname: pathname,
      })
    ) {
      setOpenMobile(false);
    }
  }, [pathname, openMobile, setOpenMobile]);

  return null;
}
