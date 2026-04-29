'use client';

import {
  TEMPLATE_KEYS,
  TEMPLATE_META,
  type TemplateKey,
} from '@/lib/templates';
import { mockCollection } from '@/mock/collection';
import { mockQuote } from '@/mock/quote';

const MOCK_DATA: Record<TemplateKey, unknown> = {
  collection: mockCollection,
  quote: mockQuote,
};

export default function Home() {
  const generate = async (template: TemplateKey) => {
    const res = await fetch(`/api/pdf?template=${template}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(MOCK_DATA[template]),
    });
    if (!res.ok) {
      const err = await res.json();
      console.error(err);
      return;
    }
    const blob = await res.blob();
    window.open(URL.createObjectURL(blob));
  };

  const preview = (template: TemplateKey) => {
    window.open(`/preview?template=${template}`);
  };

  return (
    <div style={{ padding: 40, fontFamily: 'sans-serif' }}>
      <h1 style={{ marginBottom: 32 }}>PDF Templates</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {TEMPLATE_KEYS.map((key) => (
          <div
            key={key}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 16px',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
            }}
          >
            <span style={{ flex: 1, fontWeight: 600 }}>
              {TEMPLATE_META[key].label}
            </span>
            <button onClick={() => preview(key)}>Preview</button>
            <button onClick={() => generate(key)}>Generar PDF</button>
          </div>
        ))}
      </div>
    </div>
  );
}
