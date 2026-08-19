'use client';

import Link from 'next/link';

import {
  TEMPLATE_KEYS,
  TEMPLATE_META,
  type TemplateKey,
} from '@/modules/pdf/constants/templates';
import { mockCollection } from '@/modules/pdf/tests/fixtures/collection';
import { mockQuote } from '@/modules/pdf/tests/fixtures/quote';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  AUTH_DASHBOARD_PATH,
  AUTH_SIGN_IN_PATH,
  AUTH_SIGN_UP_PATH,
} from '@/modules/auth/constants/auth';
import { PageContent } from '@/shared/page/page-content/page-content';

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
      const err: unknown = await res.json();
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
    <PageContent variant="centered" padded={false} className="gap-6">
      <header className="space-y-2">
        <p className="text-sm text-muted-foreground">Nexo</p>
        <h1 className="text-2xl font-semibold tracking-tight">Plantillas PDF</h1>
        <p className="text-sm text-muted-foreground">
          Mobile-first: acciones apiladas en móvil, fila en pantallas grandes.
        </p>
      </header>

      <nav className="flex flex-col gap-2 sm:flex-row">
        <Link
          href={AUTH_SIGN_IN_PATH}
          className={cn(buttonVariants({ variant: 'outline' }), 'h-11 w-full')}
        >
          Iniciar sesión
        </Link>
        <Link
          href={AUTH_SIGN_UP_PATH}
          className={cn(buttonVariants({ variant: 'outline' }), 'h-11 w-full')}
        >
          Crear cuenta
        </Link>
        <Link
          href={AUTH_DASHBOARD_PATH}
          className={cn(buttonVariants(), 'h-11 w-full')}
        >
          Dashboard
        </Link>
      </nav>

      <section className="flex flex-col gap-3">
        {TEMPLATE_KEYS.map((key) => (
          <article
            key={key}
            className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
          >
            <span className="flex-1 font-medium">{TEMPLATE_META[key].label}</span>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => preview(key)}
                className={cn(
                  buttonVariants({ variant: 'outline' }),
                  'h-11 w-full sm:w-auto',
                )}
              >
                Preview
              </button>
              <button
                type="button"
                onClick={() => generate(key)}
                className={cn(buttonVariants(), 'h-11 w-full sm:w-auto')}
              >
                Generar PDF
              </button>
            </div>
          </article>
        ))}
      </section>
    </PageContent>
  );
}
