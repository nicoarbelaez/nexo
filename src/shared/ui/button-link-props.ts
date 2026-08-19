/**
 * Base UI Button defaults `nativeButton=true`. When composing with Next.js
 * `Link` via `render`, the host is an <a>, so nativeButton must be false
 * (INC-008). Spread these props on every Button that renders a Link.
 */
export const buttonLinkProps = {
  nativeButton: false as const,
};
