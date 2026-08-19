import { create } from 'zustand';

type EntityBreadcrumbState = {
  titlesByHref: Record<string, string>;
  setTitle: (href: string, title: string) => void;
  clearTitle: (href: string) => void;
};

/** Record titles keyed by entity href. Pages register; the shell reads. */
export const useEntityBreadcrumbStore = create<EntityBreadcrumbState>((set) => ({
  titlesByHref: {},
  setTitle: (href, title) =>
    set((state) => ({
      titlesByHref: { ...state.titlesByHref, [href]: title },
    })),
  clearTitle: (href) =>
    set((state) => {
      const next = { ...state.titlesByHref };
      delete next[href];
      return { titlesByHref: next };
    }),
}));
