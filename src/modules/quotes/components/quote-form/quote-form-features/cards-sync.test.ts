import { beforeEach, describe, expect, it } from 'vitest';

import type { QuoteFormSection } from '@/modules/quotes/components/quote-form/quote-form-defaults';
import {
  applyKanbanColumns,
  cardsToKanbanColumns,
  draggableFeatureItems,
  emptyFeatureCard,
  ensureTrailingEmptyItem,
  featureCardsToSections,
  insertItemAfter,
  isValidKanbanColumns,
  removeFeatureItem,
  sanitizeFeatureItemText,
  sectionsToFeatureCards,
} from '@/modules/quotes/components/quote-form/quote-form-features/cards-sync';
import {
  MAX_FEATURE_ITEMS,
  resetFeatureKeySeqForTests,
  type FeatureCardForm,
} from '@/modules/quotes/components/quote-form/quote-form-features/item-keys';

describe('sanitizeFeatureItemText', () => {
  it('strips newlines and caps at 100 chars', () => {
    expect(sanitizeFeatureItemText('a\nb\nc')).toBe('abc');
    expect(sanitizeFeatureItemText('x'.repeat(120)).length).toBe(100);
  });
});

describe('ensureTrailingEmptyItem', () => {
  beforeEach(() => {
    resetFeatureKeySeqForTests();
  });

  it('appends an empty slot when the last item has text', () => {
    const next = ensureTrailingEmptyItem([
      { key: 'a', text: 'Uno' },
    ]);
    expect(next).toHaveLength(2);
    expect(next[1]?.text).toBe('');
  });

  it('does not exceed max items', () => {
    const items = Array.from({ length: 7 }, (_, i) => ({
      key: String(i),
      text: `i${i}`,
    }));
    expect(ensureTrailingEmptyItem(items)).toHaveLength(7);
  });
});

describe('sectionsToFeatureCards / featureCardsToSections', () => {
  beforeEach(() => {
    resetFeatureKeySeqForTests();
  });

  const sections: QuoteFormSection[] = [
    {
      kind: 'icon_list',
      title: 'Garantía',
      items: [{ text: '1 mes', icon: 'shield' }],
    },
    {
      kind: 'feature_group',
      title: 'Chatbot IA',
      items: [
        { text: 'Atención automática', icon: 'bot' },
        { text: 'Consulta productos' },
      ],
    },
    {
      kind: 'rich_text',
      title: 'Notas',
      items: [{ text: 'Extra' }],
    },
  ];

  it('reads card icon from the first item icon', () => {
    const cards = sectionsToFeatureCards(sections);
    expect(cards).toHaveLength(1);
    expect(cards[0]?.icon).toBe('bot');
    expect(cards[0]?.title).toBe('Chatbot IA');
    expect(cards[0]?.items[0]?.text).toBe('Atención automática');
  });

  it('writes features after icon_list and keeps other kinds', () => {
    const cards = sectionsToFeatureCards(sections);
    cards[0]!.title = 'CHATBOT IA';
    cards[0]!.icon = 'bot';
    cards[0]!.items = [
      { key: '1', text: 'Uno' },
      { key: '2', text: 'Dos' },
      { key: '3', text: '' },
    ];

    const next = featureCardsToSections(cards, sections);
    expect(next.map((s) => s.kind)).toEqual([
      'icon_list',
      'feature_group',
      'rich_text',
    ]);
    expect(next[1]?.items[0]).toEqual({ text: 'Uno', icon: 'bot' });
    expect(next[1]?.items[1]).toEqual({ text: 'Dos', icon: undefined });
    expect(next[1]?.items).toHaveLength(2);
  });

  it('preserves an existing notes-kind section when features commit (coexistence)', () => {
    const withNotes: QuoteFormSection[] = [
      ...sections,
      { kind: 'notes', title: 'Notas', items: [{ text: 'Entrega en 2 semanas' }] },
    ];
    const cards = sectionsToFeatureCards(withNotes);
    const next = featureCardsToSections(cards, withNotes);
    expect(next.map((s) => s.kind)).toEqual([
      'icon_list',
      'feature_group',
      'rich_text',
      'notes',
    ]);
    expect(next.find((s) => s.kind === 'notes')?.items).toEqual([
      { text: 'Entrega en 2 semanas' },
    ]);
  });

  it('seeds one empty composer card when there are no feature groups', () => {
    expect(sectionsToFeatureCards([])).toEqual([
      {
        key: 'feature-card-1',
        icon: '',
        title: '',
        items: [{ key: expect.any(String), text: '' }],
      },
    ]);
  });

  it('caps feature cards at 6', () => {
    const many: QuoteFormSection[] = Array.from({ length: 8 }, (_, i) => ({
      kind: 'feature_group' as const,
      title: `C${i}`,
      items: [{ text: 'x', icon: i === 0 ? 'bot' : undefined }],
    }));
    expect(sectionsToFeatureCards(many)).toHaveLength(6);
  });
});

describe('insertItemAfter', () => {
  beforeEach(() => {
    resetFeatureKeySeqForTests();
  });

  it('inserts an empty item after the given index', () => {
    const next = insertItemAfter(
      [
        { key: 'a', text: 'Uno' },
        { key: 'b', text: '' },
      ],
      0,
    );
    expect(next[1]?.text).toBe('');
    expect(next.length).toBeGreaterThanOrEqual(2);
  });
});

describe('removeFeatureItem', () => {
  beforeEach(() => {
    resetFeatureKeySeqForTests();
  });

  it('removes the item with the given key and keeps a trailing empty slot', () => {
    const items = [
      { key: 'a', text: 'Uno' },
      { key: 'b', text: 'Dos' },
      { key: 'c', text: '' },
    ];
    const next = removeFeatureItem(items, 'a');
    expect(next.map((i) => i.key)).toEqual(['b', 'c']);
    expect(next.at(-1)?.text).toBe('');
  });

  it('re-adds a trailing empty slot when the removed item was the only real one', () => {
    const items = [
      { key: 'a', text: 'Uno' },
      { key: 'b', text: '' },
    ];
    const next = removeFeatureItem(items, 'a');
    expect(next).toHaveLength(1);
    expect(next[0]?.text).toBe('');
  });

  it('is a no-op when the key does not exist', () => {
    const items = [
      { key: 'a', text: 'Uno' },
      { key: 'b', text: '' },
    ];
    expect(removeFeatureItem(items, 'missing')).toEqual(items);
  });

  it('is a no-op when targeting the trailing composer itself', () => {
    const items = [
      { key: 'a', text: 'Uno' },
      { key: 'b', text: '' },
    ];
    expect(removeFeatureItem(items, 'b')).toEqual(items);
  });
});

describe('emptyFeatureCard', () => {
  beforeEach(() => {
    resetFeatureKeySeqForTests();
  });

  it('starts with one empty trailing item', () => {
    const card = emptyFeatureCard('bot');
    expect(card.icon).toBe('bot');
    expect(card.items).toHaveLength(1);
    expect(card.items[0]?.text).toBe('');
  });
});

describe('kanban columns sync', () => {
  beforeEach(() => {
    resetFeatureKeySeqForTests();
  });

  const cards: FeatureCardForm[] = [
    {
      key: 'card-a',
      icon: 'bot',
      title: 'A',
      items: [
        { key: 'a1', text: 'Uno' },
        { key: 'a2', text: '' },
      ],
    },
    {
      key: 'card-b',
      icon: '',
      title: 'B',
      items: [
        { key: 'b1', text: 'Dos' },
        { key: 'b2', text: 'Tres' },
        { key: 'b3', text: '' },
      ],
    },
  ];

  it('omits the trailing empty composer from kanban columns', () => {
    expect(draggableFeatureItems(cards[0]!.items)).toEqual([
      { key: 'a1', text: 'Uno' },
    ]);
    const columns = cardsToKanbanColumns(cards);
    expect(Object.keys(columns)).toEqual(['card-a', 'card-b']);
    expect(columns['card-a']).toHaveLength(1);
    expect(columns['card-b']).toHaveLength(2);
  });

  it('round-trips column order and items with trailing empty restored', () => {
    const columns = cardsToKanbanColumns(cards);
    const reordered = {
      'card-b': columns['card-b']!,
      'card-a': columns['card-a']!,
    };
    const next = applyKanbanColumns(cards, reordered);
    expect(next).not.toBeNull();
    expect(next!.map((c) => c.key)).toEqual(['card-b', 'card-a']);
    expect(next![0]?.title).toBe('B');
    expect(next![0]?.items.at(-1)?.text).toBe('');
    expect(next![1]?.icon).toBe('bot');
  });

  it('moves an item between cards', () => {
    const columns = cardsToKanbanColumns(cards);
    const moved = {
      'card-a': [...columns['card-a']!, columns['card-b']![0]!],
      'card-b': [columns['card-b']![1]!],
    };
    const next = applyKanbanColumns(cards, moved);
    expect(next![0]?.items.map((i) => i.text)).toEqual(['Uno', 'Dos', '']);
    expect(next![1]?.items.map((i) => i.text)).toEqual(['Tres', '']);
  });

  it('rejects columns that exceed max items', () => {
    const full = Array.from({ length: MAX_FEATURE_ITEMS + 1 }, (_, i) => ({
      key: `x${i}`,
      text: `t${i}`,
    }));
    expect(isValidKanbanColumns({ 'card-a': full })).toBe(false);
    expect(applyKanbanColumns(cards, { 'card-a': full, 'card-b': [] })).toBeNull();
  });
});
