import type { RefinementCtx } from 'zod';

import {
  MAX_FEATURE_CARDS,
  MAX_FEATURE_ITEM_CHARS,
  MAX_FEATURE_ITEMS,
} from '@/modules/quotes/components/quote-form/quote-form-features/item-keys';
import { isIconKey } from '@/shared/forms/icon-select/icon-options';

type SectionLike = {
  kind: string;
  title: string;
  items: Array<{ text: string; icon?: string | null }>;
};

export function refineFeatureGroupSections(
  sections: SectionLike[] | undefined,
  ctx: RefinementCtx,
) {
  const list = sections ?? [];
  const featureIndexes = list
    .map((section, index) =>
      section.kind === 'feature_group' ? index : -1,
    )
    .filter((index) => index >= 0);

  if (featureIndexes.length === 0) {
    ctx.addIssue({
      code: 'custom',
      path: ['sections'],
      message: 'Agrega al menos una card de funcionalidades',
    });
    return;
  }

  if (featureIndexes.length > MAX_FEATURE_CARDS) {
    ctx.addIssue({
      code: 'custom',
      path: ['sections'],
      message: `Máximo ${MAX_FEATURE_CARDS} grupos de funcionalidades`,
    });
  }

  for (const index of featureIndexes) {
    const section = list[index]!;
    if (section.items.length > MAX_FEATURE_ITEMS) {
      ctx.addIssue({
        code: 'custom',
        path: ['sections', index, 'items'],
        message: `Máximo ${MAX_FEATURE_ITEMS} ítems por funcionalidad`,
      });
    }

    const cardIcon = section.items[0]?.icon;
    if (cardIcon && !isIconKey(cardIcon)) {
      ctx.addIssue({
        code: 'custom',
        path: ['sections', index, 'items', 0, 'icon'],
        message: 'Selecciona un icono válido',
      });
    }

    section.items.forEach((item, itemIndex) => {
      if (item.text.includes('\n')) {
        ctx.addIssue({
          code: 'custom',
          path: ['sections', index, 'items', itemIndex, 'text'],
          message: 'El ítem no puede tener saltos de línea',
        });
      }
      if (item.text.length > MAX_FEATURE_ITEM_CHARS) {
        ctx.addIssue({
          code: 'custom',
          path: ['sections', index, 'items', itemIndex, 'text'],
          message: `Máximo ${MAX_FEATURE_ITEM_CHARS} caracteres por ítem`,
        });
      }
    });
  }
}
