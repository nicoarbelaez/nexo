// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useForm } from '@tanstack/react-form';

import { emptyDefaults } from '@/modules/quotes/components/quote-form/quote-form-defaults';
import { QuoteFormNotesSection } from '@/modules/quotes/components/quote-form/quote-form-notes/notes/notes-section';
import type { QuoteFormApi } from '@/modules/quotes/components/quote-form/use-quote-form';

afterEach(() => {
  cleanup();
});

function Harness() {
  const form = useForm({ defaultValues: emptyDefaults() });
  return <QuoteFormNotesSection form={form as unknown as QuoteFormApi} />;
}

describe('QuoteFormNotesSection', () => {
  it('renders a trailing composer row with an icon select per item', () => {
    render(<Harness />);
    // Trailing composer item's icon select trigger.
    expect(screen.getByLabelText('Icono de la nota')).toBeDefined();
    expect(screen.getByLabelText('Ítem 1')).toBeDefined();
    expect(screen.getByLabelText('Título de las notas')).toBeDefined();
  });

  it('auto-appends a trailing composer as you type, and Backspace removes an empty non-composer row', () => {
    render(<Harness />);
    const firstInput = screen.getByLabelText('Ítem 1') as HTMLTextAreaElement;

    fireEvent.change(firstInput, { target: { value: 'Entrega en 2 semanas' } });
    // Typing into the trailing composer immediately opens a new one (same as Features).
    const secondInput = screen.getByLabelText('Ítem 2') as HTMLTextAreaElement;
    expect(secondInput.value).toBe('');

    fireEvent.change(secondInput, { target: { value: 'Garantía' } });
    expect(screen.getByLabelText('Ítem 3')).toBeDefined();

    // Clear item 2's text so it's an empty, non-composer row, then delete it.
    fireEvent.change(secondInput, { target: { value: '' } });
    fireEvent.keyDown(secondInput, { key: 'Backspace' });

    expect(screen.queryByLabelText('Ítem 3')).toBeNull();
    expect((screen.getByLabelText('Ítem 1') as HTMLTextAreaElement).value).toBe(
      'Entrega en 2 semanas',
    );
  });

  it('lets the notes section title be edited in the ghost input', () => {
    render(<Harness />);
    const titleInput = screen.getByLabelText(
      'Título de las notas',
    ) as HTMLInputElement;
    expect(titleInput.getAttribute('aria-required')).toBeNull();
    fireEvent.change(titleInput, { target: { value: 'Condiciones' } });
    expect(titleInput.value).toBe('Condiciones');
  });

  it('marks the title as required once there is a note item', () => {
    render(<Harness />);
    fireEvent.change(screen.getByLabelText('Ítem 1'), {
      target: { value: 'Entrega en 2 semanas' },
    });
    expect(screen.getByLabelText('Título de las notas').getAttribute('aria-required')).toBe(
      'true',
    );
  });
});
