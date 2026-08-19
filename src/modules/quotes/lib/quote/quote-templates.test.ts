import { describe, expect, it } from 'vitest';

import {
  getQuoteTemplate,
  listQuoteTemplates,
} from '@/modules/quotes/lib/quote/quote-templates';

describe('quote-templates', () => {
  it('lists seeded templates', () => {
    const templates = listQuoteTemplates();
    expect(templates.length).toBeGreaterThan(0);
    expect(templates[0]).toMatchObject({
      id: expect.any(String),
      name: expect.any(String),
      sections: expect.any(Array),
      paymentPlan: expect.objectContaining({
        columns: expect.any(Array),
        rows: expect.any(Array),
      }),
    });
  });

  it('returns web-project template with warranty + a 2-column payment plan', () => {
    const template = getQuoteTemplate('web-project');
    expect(template).toBeDefined();
    expect(template?.sections.some((s) => s.kind === 'icon_list')).toBe(true);
    expect(template?.paymentPlan.columns.length).toBeGreaterThanOrEqual(2);
    expect(template?.paymentPlan.rows.length).toBeGreaterThanOrEqual(1);
  });

  it('returns null for unknown template', () => {
    expect(getQuoteTemplate('missing')).toBeNull();
  });
});
