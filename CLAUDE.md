Guía para trabajar en este repositorio.

@AGENTS.md

## Comandos

```bash
pnpm dev
pnpm build // Nunca usar esto
pnpm start
pnpm lint
```

## Proyecto

App en Next.js para gestionar documentos de TI y negocios: cotizaciones, cuentas de cobro, contratos y facturas. Todo debe seguir el mismo diseño visual.

También expone una API para que las apps de mis clientes consulten sus documentos y no tenga que enviarlos manualmente.

## Arquitectura

Flujo principal:

`React Component → HTML → Puppeteer → PDF`

1. `POST /api/pdf` recibe `{ client, items[], total }` en `app/api/pdf/route.ts`
2. `pdf/render.ts` convierte `InvoiceTemplate` a HTML con `renderToStaticMarkup`
3. `pdf/generate.ts` usa Puppeteer para generar el PDF en A4
4. `/preview` muestra el HTML en un `<iframe srcDoc>` para revisar rápido sin generar PDF

## Archivos clave

- `pdf/templates/invoice.tsx`: template principal
- `pdf/render.ts`: React → HTML
- `pdf/generate.ts`: HTML → PDF
- `lib/env.ts`: `isProd` y `CHROMIUM_PATH`
- `@/*`: alias a la raíz del proyecto

## Variables de entorno

```env
CHROMIUM_PATH=/usr/bin/chromium-browser
```

Obligatoria en producción. En desarrollo se usa Chromium embebido.

## Reglas

- Nunca usar any como tipo
- El template PDF debe seguir el diseño definido.
- Usar componentes reutilizables.
- No usar Tailwind dentro del template PDF si el HTML se renderiza con `renderToStaticMarkup`; usar estilos inline.
- Pensar en PDF, no en web: layouts simples, estables y predecibles.
- La lógica va fuera del template; el template solo renderiza.

## Desarrollo

Editar `pdf/templates/invoice.tsx` y revisar en `/preview`. Usar `POST /api/pdf` solo para validar el PDF final.
