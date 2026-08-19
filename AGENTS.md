<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md — Nexo

## Project overview

Nexo generates invoice/quote/collection PDFs and authenticated app flows with Next.js App Router, React, Tailwind CSS v4, shadcn/ui, Zod, TanStack (Query/Form/Table/Hotkeys/Devtools), Zustand, Puppeteer, Prisma, PostgreSQL (pgvector), Redis, and Better Auth.

**Stack:** Next.js 16 · React 19 · Tailwind 4 · shadcn/ui · TypeScript 5 · Zod 4 · TanStack Query/Form/Table/Hotkeys/Devtools · Zustand · Prisma 7 · PostgreSQL 17 + pgvector · Redis 7 · Better Auth · Puppeteer/Chromium · Vitest · ESLint 9 · Prettier · pnpm · Docker

## SDD (obligatorio)

Artifact store: **Engram only** (`.engram/config.json` → `artifact_store: "engram"`). No `openspec/` en el repo.

- Artifacts: `sdd/{change}/{explore|proposal|spec|design|tasks|apply-progress|verify-report|archive-report}`
- Project context: `sdd-init/nexo` · testing: `sdd/nexo/testing-capabilities` · main specs: `sdd/nexo/main-specs`
- Strict TDD: `true`

## Mobile-first (obligatorio)

Toda UI debe diseñarse **mobile-first**:

1. Estilos base = viewport móvil (touch targets ≥ 44px, tipografía legible, una columna).
2. Mejoras progresivas con `sm:` / `md:` / `lg:` — nunca al revés.
3. Navegación y CTAs usables con el pulgar; formularios a ancho completo en móvil.
4. Probar mentalmente 320–430px antes de desktop.
5. Evitar hover-only; no depender de layouts de escritorio como default.

## Design system (obligatorio)

Antes de **cualquier** cambio de UI (páginas, formularios, componentes, colores, tipografía, espaciado, motion):

1. Leer [`DESIGN.md`](DESIGN.md).
2. Usar solo tokens de [`src/app/globals.css`](src/app/globals.css) vía clases Tailwind (`bg-primary`, `text-muted-foreground`, etc.).
3. **Prohibido** hardcodear hex/rgb/hsl en componentes.
4. Si falta un token: extender `globals.css` (`:root` / `.dark` + `@theme inline`) y luego usarlo.
5. Seguir checklist UX de `DESIGN.md` (a11y, touch ≥44px, focus, loading, reduced-motion).
6. App shell / IA del sidebar: sección **App shell / navegación** en `DESIGN.md` (no reinventar grupos ni anchos).

shadcn vive en `src/components/ui/` — componer antes de inventar.

## Nombres de archivos (obligatorio)

Todos los archivos del repo usan **kebab-case** (minúsculas + guiones `-`). **Prohibido** PascalCase o camelCase en nombres de archivo.

| Incorrecto             | Correcto                 |
| ---------------------- | ------------------------ |
| `SignUpForm.tsx`       | `sign-up-form.tsx`       |
| `SignInForm.tsx`       | `sign-in-form.tsx`       |
| `createPdfResponse.ts` | `create-pdf-response.ts` |
| `DocumentLayout.tsx`   | `document-layout.tsx`    |

- Exportaciones React / tipos pueden seguir en PascalCase (`export function SignUpForm`).
- Carpetas también kebab-case (`sign-in/`, no `SignIn/`).
- Excepción: archivos exigidos por el framework (`page.tsx`, `layout.tsx`, `route.ts`, `middleware`/`proxy.ts`, `next.config.ts`).
- Archivos nuevos **siempre** en kebab-case; al tocar un archivo legacy en PascalCase, renombrarlo en el mismo cambio.

### Nombres genéricos prohibidos (obligatorio)

**Prohibido** nombrar un archivo con un sustantivo genérico bare (`card.tsx`, `section.tsx`, `items.tsx`, `select.tsx`, `handle.tsx`, `overlay.tsx`, `list.tsx`, `row.tsx`…), **incluso dentro de una carpeta de dominio**. La carpeta agrupa; el nombre del archivo debe seguir siendo autodescriptivo si se lo mira **solo** — pestaña del editor, resultado de búsqueda global (`Ctrl+P`), stack trace, o un grep sin contexto de ruta. Con docenas de módulos, `card.tsx` aparece 5 veces en el repo y ninguna dice qué card es.

Regla: el nombre de archivo refleja su export principal (mismo criterio que shadcn/bulletproof-react: kebab-case del componente/función exportada), no un rol genérico repetible.

| Incorrecto                                                        | Correcto                                             | Por qué                                                                                            |
| ----------------------------------------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `quote-form-features/card.tsx` (exporta `QuoteFormFeatureCard`)   | `quote-form-features/feature/feature-card.tsx`       | `card.tsx` colisiona con `components/ui/card.tsx`; el nombre no dice qué card es fuera de contexto |
| `quote-form-features/items.tsx` (exporta `QuoteFormFeatureItems`) | `quote-form-features/feature/feature-items.tsx`      | igual — “items” es genérico en cualquier módulo con listas                                         |
| `quote-form-features/icon/select.tsx`                             | `quote-form-features/icon/icon-select.tsx`           | colisiona con `components/ui/select.tsx`                                                           |
| `shared/forms/section/section.tsx` (exporta `FormSection`)        | `shared/forms/section/form-section/form-section.tsx` | “section” es ambiguo entre `pdf/components/primitives/section.tsx` y este                          |
| `feature/kanban/handle.tsx`                                       | `kanban/feature-item/feature-item-handle.tsx`        | “handle” no dice de qué (¿card? ¿item?)                                                            |

Esto **no reemplaza** la regla de Carpetas por dominio (siguiente sección) — se aplica primero el nombre autodescriptivo, y **después** el gate de dominio puede pedir anidar si 2+ archivos ya renombrados comparten prefijo al mismo nivel (ver ejemplo real arriba: `feature-card`/`feature-items`/`feature-ui-classes` en `quote-form-features/` terminaron agrupados en `feature/` porque el gate algorítmico así lo exige — no se resuelve acortando el nombre de vuelta a algo genérico).

Fuentes: [Next.js File Naming Best Practices](https://shipixen.com/blog/nextjs-file-naming-best-practices), [React Folder Structure Best Practices — Robin Wieruch](https://www.robinwieruch.de/react-folder-structure/), [bulletproof-react project-structure.md](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md).

### Componentes genéricos atrapados en un módulo de dominio (obligatorio)

Un componente **sin lógica de negocio de un dominio específico** (selects genéricos,
headers con icono+título, listas reordenables, wrappers de chrome) no debe vivir
dentro de `modules/{dominio}/` solo porque fue el primer feature que lo necesitó.
Señales de que un componente es candidato a `shared/`:

- Su nombre describe un **rol de UI** (`IconSelect`, `CardHeader`, `SortableItemList`),
  no un concepto del dominio (`QuoteBreakdownTable`, `ClientTaxIdField`).
- Sus props/tipos no mencionan entidades del dominio (`Quote`, `Client`, `Document`)
  — solo primitivos (`string`, `ReactNode`, arrays con `{key, text}`).
- Al añadir una **segunda** feature (incluso en el mismo módulo) que necesita el
  mismo componente, se descubre que ya no encaja bajo su carpeta original.

Caso real: `QuoteFormIconSelect`, `QuoteFormCardHeader`, `QuoteFormFeatureItems`
vivían en `quote-form-features/` (nombradas como si fueran de "quote") pero no
tenían ninguna lógica de cotizaciones — eran un select de iconos, un header
icono+título, y una lista reordenable genéricos. La sección "Notas" del mismo
formulario los necesitó fuera del contexto de "features", exponiendo el error.
Se movieron a `shared/forms/icon-select/`, `shared/forms/card-header/`,
`shared/forms/sortable-item-list/` (ver INC-019 en `docs/incidents.md`).

Regla: al **crear** un componente, preguntar "¿esto tiene lógica de {dominio actual},
o es un rol de UI que cualquier otro módulo también podría necesitar?". Si es lo
segundo, va a `shared/` desde el día uno — no esperar a la segunda feature para
moverlo. Si ya existe mal ubicado y se detecta al tocarlo, moverlo en el mismo
cambio (mismo principio que "Carpetas por dominio", punto 6: no dejar deuda).

## Carpetas por dominio (obligatorio)

Cuando **2 o más archivos de implementación** en el mismo nivel comparten un subdominio (mismo prefijo kebab **o** mismo concern), **extraerlos a una subcarpeta** kebab-case. Un archivo solo (o un único `.ts` + su `.test.ts`) **se queda plano** — no crear carpetas preventivas.

Aplica a **todo** `src/` (`shared/`, `modules/`, `components/`, `hooks/`, …). No es opcional ni “solo auth”.

| Incorrecto (todo plano, dominios mezclados)                                   | Correcto                                                           |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `lib/username.ts` + `lib/username-plugin.ts` + `lib/username-availability.ts` | `lib/username/{username,username-plugin,username-availability}.ts` |
| `forms/password-strength.ts` + `forms/password-visibility.ts`                 | `forms/password/{password-strength,password-visibility}.ts`        |
| `forms/option-select.tsx` + `forms/option-combobox.tsx`                       | `forms/option/{option-select,option-combobox}.tsx`                 |
| `forms/field-errors.ts` + `forms/form-field.tsx`                              | `forms/field/{field-errors,form-field}.ts(x)`                      |
| `components/client-form-*.tsx` (2+)                                           | `components/client-form/{…}`                                       |
| `lib/map-auth-api-error.ts` (+ test) sin hermanos                             | se queda en `lib/` (plano)                                         |
| `forms/phone-input-formatter.ts` solo                                         | se queda en `forms/` (plano)                                       |
| `services/auth.ts` + `auth-client.ts` (entrypoints del módulo)                | plano permitido (gate allowlist)                                   |

Reglas:

1. Contar **implementaciones** (`.ts` / `.tsx`), no tests: un `foo.ts` + `foo.test.ts` **no** obliga carpeta.
2. Si al **añadir** el 2.º archivo de implementación del mismo dominio, **mover** el existente y el nuevo a la subcarpeta en el mismo cambio (actualizar imports).
3. Tests viajan con su implementación.
4. No mezclar dominios distintos en la misma carpeta “porque son del módulo X”.
5. **Gate CI/local:** `pnpm check:domain-folders` (script `scripts/check-domain-folders.mjs`). Forma parte de `pnpm validate`. Si falla → `/refactor` a subcarpetas **antes** de merge.
6. Al tocar una carpeta que ya violó el umbral, corregirla en el mismo cambio (no dejar deuda).
7. El gate recorre **recursivamente todo** `src/` — también dentro de carpetas que ya son de dominio (ej. `entity-data-grid/`, `quote-form/`). No hay allowlist de carpetas exentas por nombre; una carpeta de dominio puede seguir teniendo sub-clusters sin agrupar y el gate debe detectarlos.
8. **Evitar encadenamiento infinito:** si el prefijo detectado no es más específico que **algún ancestro** en la ruta (padre, abuelo, …, no solo el padre directo — ej. prefijo `entity-data-grid` dentro de `entity-data-grid/render/`, o `quote` dentro de `quote-form/`), **no** se anida — ya está suficientemente agrupado más arriba en la cadena. Solo se anida cuando el prefijo **extiende** el nombre de algún ancestro (ej. `quote-form-date` dentro de `quote-form/`) o es un subdominio no relacionado a la cadena de carpetas (ej. `format` dentro de `quotes/`). Esta es una regla algorítmica del gate — **no** una allowlist manual: no agregar excepciones case-by-case a `ALLOW_FLAT_PREFIXES` en `scripts/check-domain-folders.mjs` para este tipo de caso.
9. **Excepción:** código vendorizado (`src/components/ui/**`, `src/components/reui/**`, `src/components/examples/**`) queda fuera del gate — se trata como dependencia, no se reestructura (ver §1e). `components/examples/` son los demos que deja el CLI de shadcn/ReUI al instalar un patrón (ej. `c-frame-1.tsx`); no se usan en la app, no se agrupan.

Ejemplo `shared/forms` + clients:

```text
src/shared/forms/
├── character-count-textarea.tsx   # plano (1)
├── image-file-upload.tsx          # plano (1)
├── phone-input-formatter.ts       # plano (1)
├── field/                         # field-errors + form-field
├── formatted-input/               # formatted-input + input-leading-icon
├── option/                        # option-select + option-combobox
└── password/                      # password-strength + password-visibility

src/modules/clients/components/
├── client-form/                   # sheet, body, fields, defaults, hook
├── client-detail/                 # view, profile, associations
└── clients/                       # list, grid, tabs, card, empty, header
```

**Prohibido** nombrar carpetas de UI con jerga Atomic Design (`atoms/`, `molecules/`, `organisms/`). Usar nombres de rol/dominio claros (`primitives/`, `blocks/`, `sections/`, `templates/`, o por feature).

Tema / apariencia (claro-oscuro) **no** vive en `modules/auth`: solo `src/shared/theme/theme-toggle/` (`theme-toggle.tsx`, `theme-toggle-bubble.tsx`) + `shared/providers/theme-provider.tsx`. Ver INC-004.

## Setup

```bash
pnpm install
cp .env.example .env.local   # ya incluye Postgres/Redis de desarrollo
pnpm db:up                   # Postgres (pgvector:pg17) + Redis
pnpm db:migrate:deploy       # aplica migraciones versionadas
pnpm dev
```

Puertos locales por defecto (evitan choques con otros stacks): **Postgres `5433`**, **Redis `6380`**.

| Command                                         | Purpose                                                      |
| ----------------------------------------------- | ------------------------------------------------------------ |
| `pnpm dev` / `build` / `start`                  | App                                                          |
| `pnpm lint` / `typecheck` / `test` / `validate` | Calidad                                                      |
| `pnpm db:up`                                    | Levantar Postgres + Redis                                    |
| `pnpm db:down`                                  | Parar contenedores (conserva datos)                          |
| `pnpm db:remove`                                | Eliminar contenedores                                        |
| `pnpm db:reset`                                 | Borrar volúmenes, recrear y `migrate deploy`                 |
| `pnpm db:migrate` / `db:migrate:dev`            | Crear/aplicar migración en desarrollo (`prisma migrate dev`) |
| `pnpm db:migrate:deploy`                        | Aplicar migraciones existentes (CI/prod)                     |
| `pnpm db:migrate:status`                        | Estado de migraciones                                        |
| `pnpm db:generate` / `db:studio`                | Client / Studio                                              |
| `pnpm build:pdf-css`                            | CSS PDF                                                      |

Package manager: **pnpm only**.

### Env

- `DATABASE_URL`, `POSTGRES_*` — PostgreSQL
- `REDIS_URL`, `REDIS_PORT` — Redis
- `BETTER_AUTH_SECRET` (≥32 chars), `BETTER_AUTH_URL`
- `CHROME_PATH` — override Chromium (Docker: `/usr/bin/chromium`)

---

## Prisma migrations (obligatorio)

**Toda** migración de schema se hace con el **CLI de Prisma**. Nunca SQL manual suelto fuera de `prisma/migrations/**/migration.sql` generado/gestionado por Prisma.

Antes de tocar **cualquier** archivo de `prisma/schema/`, leer [`docs/database-design.md`](docs/database-design.md) — es normativo, no opcional (mismo peso que `DESIGN.md` para UI).

### Schema multi-archivo

El schema **no** es un único archivo: vive en la carpeta `prisma/schema/`, un dominio por archivo (`issuer.prisma`, `client.prisma`, `document.prisma`, `payment.prisma`, `audit.prisma`, …), todos kebab-case. `generator` + `datasource` viven **solo** en `prisma/schema/schema.prisma`; el resto son modelos. `prisma.config.ts` apunta al **folder** (`prisma/schema`), no a un archivo. Referencias cruzadas entre archivos (un enum declarado en `client.prisma` usado en `supplier.prisma`) funcionan sin import — Prisma las resuelve automáticamente dentro del folder.

**Cuidado con `generator client.output`:** la ruta es relativa al archivo que declara el bloque `generator`, no a la raíz del repo. Vive en `prisma/schema/schema.prisma` (un nivel más adentro que el viejo `prisma/schema.prisma`), así que la ruta lleva un `../` extra. Si el output queda mal, `prisma generate` escribe en el lugar equivocado y `assertPrismaDelegates` explota en runtime con un mensaje que no apunta a la causa real.

### Permitido

```bash
pnpm db:migrate:dev          # desarrollo: crea migration + aplica
pnpm db:migrate:deploy       # CI/prod: solo aplica migraciones existentes
pnpm db:migrate:status
pnpm db:generate
```

Tras cambiar plugins de Better Auth: actualizar schema y crear migración con `migrate dev`.

### Prohibido

- `prisma db push` / `pnpm db:push` (rompe el historial y desincroniza prod).
- Editar a mano migraciones **ya aplicadas** en shared/prod.
- Aplicar DDL “a ojo” en psql/GUI y no reflejarlo en migraciones.
- Comitear cambios del schema **sin** la carpeta `prisma/migrations/...` correspondiente.
- `DROP ... IF EXISTS` defensivo en cualquier migración — una migración corre una sola vez contra una base que no tiene el objeto todavía; usar `CREATE OR REPLACE` para funciones.

### Flujo correcto

1. Editar el archivo de dominio correspondiente en `prisma/schema/`.
2. `pnpm db:migrate:dev --name <descripcion>`.
3. Revisar el SQL generado.
4. Si hay DDL destructivo intencional, añadir en el SQL: `-- destructive: approved`.
5. CI debe pasar: `migrate deploy` + `migrate diff --from-config-datasource --to-schema prisma/schema --exit-code`.

Si schema y migraciones divergen, la tarea **no** está terminada.

### SQL crudo (triggers, funciones, CHECK)

Prisma no puede expresar triggers, funciones plpgsql ni `CHECK`. El **único** camino sancionado:

```bash
pnpm db:migrate:dev --create-only --name <descripcion>
```

Esto genera un `migration.sql` vacío que se completa a mano (funciones vía `CREATE OR REPLACE FUNCTION`, triggers vía `CREATE TRIGGER`/`CREATE CONSTRAINT TRIGGER`, constraints vía `ALTER TABLE ... ADD CONSTRAINT ... CHECK`) y luego se aplica igual que cualquier otra migración. **Nunca** SQL suelto fuera de `prisma/migrations/**/migration.sql`.

**Interacción con el gate destructivo:** funciones, triggers y `CHECK` no aparecen en la lista de patrones que grepea `.github/scripts/check-destructive-migrations.sh` (`DROP TABLE/COLUMN/CONSTRAINT/INDEX`, `TRUNCATE`, `RENAME`, `ALTER COLUMN ... SET NOT NULL/TYPE`), así que un archivo `--create-only` bien escrito (sin `DROP ... IF EXISTS`) pasa el gate limpio. Si de verdad hace falta un patrón flagged, agregar `-- destructive: approved` con una justificación de una línea — nunca retorcer el SQL para esquivar el grep.

---

## Docker

- **Infra local:** `docker-compose.yml` → solo `postgres` (`pgvector/pgvector:pg17`) + `redis` (`redis:7-alpine`).
- **App producción:** `Dockerfile` multi-stage, Next.js `output: "standalone"`, Chromium instalado para PDF (SaaS self-hosted).
- Healthcheck: `GET /api/health`.

```bash
docker build -t nexo:local .
docker run --rm -p 3000:3000 --env-file .env.local nexo:local
```

---

## CI (GitHub Actions)

Workflow: `.github/workflows/ci.yml` en `ubuntu-latest` (gratis en repos públicos; minutos limitados en privados).

Jobs:

1. **checks** — lint, typecheck, test, build
2. **migrations** — gate destructivo + `migrate deploy` + drift (`migrate diff --exit-code`)
3. **docker-build** — valida que la imagen de producción construye

Docs: [CI](https://docs.github.com/en/actions/get-started/continuous-integration) · [service containers](https://docs.github.com/en/actions/use-cases-and-examples/using-containerized-services/about-service-containers) · Prisma migrate workflows.

Si la cuota de Actions no alcanza: priorizar job `checks`+`migrations` y mover `docker-build` a self-hosted / nightly; o runners self-hosted.

---

## Dinero / numeric (obligatorio)

Todo monto, tasa o cantidad es `Decimal @db.Decimal(18,4)` (tasas `Decimal(7,4)`, tasa de cambio `Decimal(18,8)`) — **nunca** `Int` en unidades menores, **nunca** `float`.

- `Decimal` se construye **solo** dentro de `src/shared/money/` — nada más importa `Decimal` de `@prisma/client-runtime-utils` (regla ESLint `no-restricted-imports` lo bloquea fuera de ahí). Segunda implementación de este módulo = INC-004/§1b otra vez, aplicado a dinero.
- El formato de cable (API request/response) es un **string decimal** (`moneyToWire`/`moneyFromWire`), nunca un `number`. Un `Decimal` jamás cruza `NextResponse.json`; los DTOs declaran esos campos como `string`.
- **Prohibido** `Number(decimal)` fuera de `shared/money` — reintroduce el error de punto flotante que esta regla existe para eliminar. La única conversión `Decimal -> number` sancionada es `moneyToDisplayNumber`, justo antes de `Intl.NumberFormat`.
- Contrato de redondeo (resumen; las 7 cláusulas completas están en `docs/database-design.md` regla 3): half-up, escala = `currency.minor_unit` (nunca hardcodeado), una sola vez por línea, nunca re-redondeado después. La misma función calcula el total de un borrador y el total al emitir — para el mismo input, son bit-idénticos.

Ver [`docs/database-design.md`](docs/database-design.md) para el contrato completo.

## Auditoría (obligatorio)

Toda escritura mutante en un modelo auditado (`issuer`, `client`, `supplier`, `document`, `document_item`, `quote`, `invoice`, `collection_account`, `payment`, `payment_allocation`, `numbering_sequence`, `client_numbering_sequence`) pasa por `withActor()` (`src/lib/prisma/actor/with-actor.ts`).

- Una escritura fuera de un contexto de actor **lanza** `MissingActorError` — **500, no 401** (la sesión ya se validó antes; llegar sin actor es un bug del servidor, no del cliente).
- `SET LOCAL` no acepta parámetros — el equivalente seguro es `set_config('app.user_id', $1, true)`, nunca interpolar el valor en el string SQL.
- `audit_log` (trigger, diff mecánico `old_row`/`new_row`) vs `domain_event` (app, hecho de negocio con nombre): si se lo pondrías en un email al cliente o en una línea de tiempo de la UI, es `domain_event`; si responde "quién cambió este campo y qué tenía antes", es `audit_log`.

Ver [`docs/database-design.md`](docs/database-design.md) (regla 9-10) para la lista exacta de tablas auditadas y sus exclusiones.

## Reglas obligatorias del agente

### 1. Nunca reinventar la rueda

Priorizar shadcn, Better Auth, Zod, TanStack (Query/Form/Table/Hotkeys), Zustand, Prisma, Vitest, Docker oficiales.

### 1a. UI shadcn / ReUI primero (obligatorio)

**Prohibido** HTML crudo estilizado a mano en la app UI (`src/app`, `src/modules/**` excepto PDF). Antes de escribir `<table>`, `<input>`, `<button>`, `<select>`, etc. con clases ad-hoc:

1. **Buscar** en este orden: `src/components/ui/` (shadcn) → `src/components/reui/` / `src/shared/` → registry ([shadcn](https://ui.shadcn.com/docs/components), [ReUI](https://reui.io/components/table), [Animate UI](https://animate-ui.com/docs/components/), [Modern UI](https://modern-ui.org/docs/components/)).
2. **Instalar** si falta: `pnpm dlx shadcn@latest add <componente>` o `@reui/c-…` / `@reui/<primitivo>` — **luego** adaptar al dominio. Si el 2.º archivo del dominio queda plano → carpeta (ver Carpetas por dominio).
3. **Componer** — no reinventar tablas, badges, sheets, forms, timelines, empty states.

**Tablas:** ver §1g (sistema único de tablas). **Prohibido** `<table className="…">` + `thead`/`tbody`/`tr`/`th`/`td` crudos en la app. TanStack Table = headless (columnas/state); el markup semántico sigue siendo shadcn `Table`. Excepción: `src/modules/pdf/**` (HTML para Puppeteer).

**Formularios / controles:**

1. Componer desde `src/components/ui/` — `Input`, `Label` / `Field` + `FieldLabel`, `Textarea`, `Combobox`, `Select`, `Checkbox`, `Button`, `Empty`, `Item`, `Sheet`, etc.
2. Siempre `FormField` (ver §1c). **Prohibido** inventar `<label>` + `<input type="file|text">` sueltos o “(opcional)” en labels.
3. Uploads: `ImageFileUpload` (ReUI `c-file-upload-2`).
4. Selects fijos: `OptionSelect`. Buscables: `OptionCombobox` (ReUI `c-combobox-5`). Altura en el primitive (`--control-height`).
5. Textareas con contador: `CharacterCountTextarea` (ReUI `c-textarea-6`).
6. Sheets: ReUI chrome flotante (`SheetBody`/`ScrollArea` + footer fijo). Default `variant="floating"` (`inset-y-4`, `100svh-2rem`, `min(32rem, 100vw-2rem)`). Sidebar móvil: `variant="flush"`.
7. Password: `PasswordInput` / `PasswordStrengthMeter` en `src/components/ui/password/`.
8. Excepción mínima de HTML: semántica estructural (`<form>`, `FieldSet`, landmarks, `<section>`/`<h2>`).

Incorrecto:

```tsx
<table className="w-full border-collapse text-sm">
  <thead><tr><th>…</th></tr></thead>
  <tbody>{rows.map(() => <tr><td>…</td></tr>)}</tbody>
</table>

<label htmlFor="logo">Logo (opcional)</label>
<input id="logo" type="file" className="border ..." required />
```

Correcto:

```tsx
<Card className="p-0">
  <Table>
    <TableHeader>…</TableHeader>
    <TableBody>…</TableBody>
  </Table>
</Card>

<form noValidate>
  <ImageFileUpload label="Logo" onFileChange={setFile} />
  <OptionCombobox label="Tipo" required options={options} value={value} onChange={setValue} />
  <CharacterCountTextarea label="Notas" maxChars={5000} softLimit value={notes} onChange={setNotes} />
</form>
```

### 1b. Refactor antes de crear (obligatorio)

Antes de añadir una funcionalidad nueva:

1. Buscar código/librería existente (`Grep`, `src/shared`, `src/components/ui`, módulos).
2. Si hay solape: **refactorizar** (extraer, reutilizar, unificar) — no duplicar.
3. Solo crear algo nuevo cuando no exista un path razonable en el stack.

### 1f. Rutas App Router — sin archivos pasamanos (INC-011)

`src/app/**/page.tsx` **es** la ruta (Next lo exige). Puede ser delgado: `await params` / `searchParams` y montar la feature de `modules/`.

**Sí crear** un componente en `modules/` cuando **es** la pantalla: query, layout, acciones, estados. Ejemplos válidos: `ClientDetailView`, `QuoteDetailView`, `QuoteFormPage`, `ClientsListView`, `SignInForm`.

**Prohibido** un tercer archivo cuya única pega es reenviar props o repetir el mismo `useQuery`:

```tsx
// MAL — EditQuoteView no se reutiliza y vuelve a fetch-ear
// page.tsx → EditQuoteView → QuoteFormPage
export default async function Page({ params }) {
  const { id } = await params;
  return <EditQuoteView quoteId={id} />;
}

// BIEN — la ruta desenlaza id; la feature ya existente pinta
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <QuoteFormPage mode="edit" quoteId={id} />;
}
```

| Hacer                                                                       | No hacer                                                             |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `page.tsx` servidor que espera `params`/`searchParams` y pasa ids/callbacks | `'use client'` en `page.tsx` solo para `useParams` si un await basta |
| Título estático en el `page.tsx` RSC (`EntityListHeading`)                  | Hidratar un H1 que nunca cambia dentro del list view                 |
| Un fetch en el componente que ya carga el recurso                           | Wrapper que copia loading/error/query de su hijo                     |
| Extraer archivo si hay **2+ callers** o >250 líneas                         | Extraer “por si acaso” o “para que page sea async”                   |

`createXService()` en `services/` **sí**: es composition root de API (varias routes). No es un pasamanos de UI.

### 1c. Formularios (obligatorio)

**Checklist anti-regresión (INC-005 — no omitir):**

| #   | Regla               | Incorrecto                                                                                       | Correcto                                                                                            |
| --- | ------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| 1   | `<form noValidate>` | Form sin `noValidate` + `required` HTML → popup nativo                                           | `noValidate` + Zod + `FieldError`                                                                   |
| 2   | Shell               | Reinventar `Field`/`label`/`error` por feature                                                   | `FormField` (`src/shared/forms/field/form-field.tsx`)                                               |
| 3   | Obligatorio         | Texto “(opcional)” / “(obligatorio)” en el label                                                 | `required` en `Label` (`FormField` / `FieldLabel` lo reenvían) → `*` rojo                           |
| 4   | Errores             | Popup nativo, `Alert`, “Valor inválido”, `<p>` suelto, **o `FieldError` bajo un input de tabla** | Páginas/sheets: `FieldError` + `toFieldErrors`. **Celdas de tabla:** `TableInputErrorTooltip` (§1g) |
| 5   | Mensajes            | Copy inventado en UI                                                                             | Español **en el schema Zod**                                                                        |
| 6   | Sheet footer        | `flex-col` / botones apilados a full width                                                       | `SheetFooter` en **fila** (`flex-row`)                                                              |
| 8   | Copy visible        | Jerga técnica (API, Zod, DIAN, soft-delete)                                                      | Qué puede hacer o qué pasa, en lenguaje de producto                                                 |

- Validar con **Zod** + **TanStack Form** (`validators.onSubmit` / field validators). Zod 4 es Standard Schema: pasar el schema directo (sin adapter legacy de Zod 3). Schema isomórfico en `modules/{entity}/schemas` (front + API).
- **`<form noValidate>` obligatorio** (referencia: `sign-in-form.tsx`, `client-form/client-form-sheet.tsx`). Sin eso, el `required` del input dispara el popup nativo del navegador y **nunca** llega Zod ni `FieldError`.
- **Shell canónico:** `FormField` (`src/shared/forms/field/form-field.tsx`) — `Field` + `FieldLabel` + control + `FieldError`. **No** reimplementar asteriscos, labels “(opcional)” ni stacks de error por feature.
- **Requerido vs opcional:** `required` en `Label` (lo reenvían `FormField` / `FieldLabel`) pinta el marcador rojo. **Prohibido** copiar `*` / `(obligatorio)` a mano en features o headers de tabla. Si el campo es opcional, **omite** `required` — **prohibido** sufijos “(opcional)” en el texto del label. En el control: `aria-required` (+ `required` HTML está bien **solo** si el form tiene `noValidate`).
- Controles: solo shadcn / shared — `Input`, `Textarea` / `CharacterCountTextarea`, `OptionSelect` (listas fijas) / `OptionCombobox` (buscable), `Checkbox`, `ImageFileUpload`, `FormattedInput`, `CurrencyInput`, `QuantityNumberField`, `Button` — con `data-invalid` / `aria-invalid`. Altura en el primitive (`--control-height` en `Input` / `Button` `size="default"`); **prohibido** repetir `h-(--control-height)` en features. Ver §1a.
- **Look de celda / inline (INC-015):** `variant` y `underline` viven en el primitive (`Input`, `InputGroup`, `CurrencyInput`, `QuantityNumberField`). `underline` (default `false`) pinta **solo** el borde inferior (lados y arriba transparentes). En tablas: `variant="ghost"` + `underline`. **Prohibido** un wrapper de feature (`GhostTextCell`, `GhostCurrencyCell`, …) cuya única pega es reenviar esas props o un `className`. Chrome compartido: `inputChromeClassName` en `src/components/ui/input-chrome.ts`.
- Máscaras / formateo de input: **no** reinventar. Usar `FormattedInput` (`src/shared/forms/formatted-input/`) + `TextInputFormatter` (ej. teléfono → `createPhoneInputFormatter` display `300 1234567`, NIT → `createColombianTaxIdFormatter`). El valor persistido al API/DB debe ser **sin máscara** (dígitos); el schema Zod normaliza.
- Portales Select/Combobox: `z-[80]` (por encima del Sheet `z-[70]`) — si el menú no abre dentro de un Sheet, revisar z-index (INC-006).
- **Nunca** enviar al API sin validar; si falla Zod o el API, dar feedback visible.
- Errores de campo: **solo** `FieldError` + `toFieldErrors` / `fieldHasError` (`src/shared/forms/field/field-errors.ts`), **excepto inputs dentro de una tabla** → `TableInputErrorTooltip` (§1g). Mensajes en español **en el schema Zod** (no fallbacks opacos). Feedback global (API success/error): shadcn [Toast](https://ui.shadcn.com/docs/components/base/toast) (`toast.add` / `toast.promise`) — `Toaster` vive en `AppProviders`.
- Sheet de formulario: acciones del footer en **fila** (Cancelar | Guardar), no columna. Ver `SheetFooter` en `src/components/ui/sheet.tsx`.

```tsx
import { Input } from '@/components/ui/input';
import { fieldHasError } from '@/shared/forms/field/field-errors';
import { FormField } from '@/shared/forms/field/form-field';

<form
  noValidate
  onSubmit={(event) => {
    event.preventDefault();
    void form.handleSubmit();
  }}
>
  {/* … */}
  const isInvalid = fieldHasError(field.state.meta.errors);
  <FormField htmlFor={field.name} label="Email" required errors={field.state.meta.errors}>
    <Input id={field.name} aria-invalid={isInvalid} aria-required required />
  </FormField>
</form>;
```

#### Nunca cambiar el estilo de un input sin que se pida — INC-018

Un wrapper opt-in (`MarkdownHighlightInput`/`MarkdownHighlightTextarea`) forzaba `font-mono` tanto en el overlay como en el control real, y ese `font-mono` se filtraba silenciosamente al montarlo en Título/Concepto (`quote-form-datos-section.tsx`) — esos dos campos terminaron con una tipografía distinta a **todos** los demás inputs de la app, sin que nadie lo hubiera pedido (INC-018).

Regla: agregar una feature a un input (highlighting, máscara, contador, lo que sea) **nunca** cambia su apariencia visual salvo que el pedido lo diga explícitamente. Si la feature necesita una propiedad tipográfica específica por una razón técnica real (ver el caso de abajo), esa razón se documenta en el código **y** se prefiere la opción que menos diverge del resto de la app.

**Caso resuelto — sistema de overlay de markdown (`src/shared/forms/highlight/markdown-highlight/`):** el overlay pinta spans de color detrás de un input/textarea con texto invisible; para que el cursor y el texto coloreado queden alineados, el overlay y el control real deben compartir **exactamente** las mismas métricas tipográficas (`font-family`, tamaño, peso, `letter-spacing`, `line-height`). La versión anterior usaba una fuente monoespaciada para garantizar eso incluso con `**negrita**`/`*cursiva*` (en monospace, el ancho de un glifo no cambia con el peso/estilo). Decisión: usar `font-sans` (el default de la app, Plus Jakarta Sans) en ambas capas — se acepta que un segmento en negrita/cursiva puede desalinearse unos px del cursor real (glifo cambia de ancho en fuente proporcional) a cambio de que **ningún** input de la app tenga una tipografía distinta a las demás. El box-model del overlay (padding, altura, radio) se deriva de las **mismas** funciones que usa el control real (`inputChromeClassName` / `textareaVariants`), nunca de una clase duplicada a mano — así variant/underline/asInput no pueden volver a divergir entre las dos capas.

### 1d. Datos remotos / client state (obligatorio)

- Lecturas/escrituras al servidor: **TanStack Query** (`useQuery` / `useMutation`) con keys estables — cache + dedupe = **sin llamadas repetidas** innecesarias.
- Providers: `src/shared/providers/app-providers.tsx` + `src/shared/lib/query-client.ts`.
- Estado UI local (modales, toggles): **Zustand** (`src/shared/stores/`). Patrón del repo: `create<State>((set) => ({...}))` plano — **no** la jerarquía class-based/`internal_*`/`flattenActions` de otros proyectos; eso es sobreingeniería para un store de UI simple (§13).
- Tablas interactivas: **TanStack Table v9** (`src/shared/table/create-table.ts`) — ver §1g.
- Atajos: **TanStack Hotkeys** (`useHotkey` / `HotkeysProvider`).
- Devtools solo en desarrollo (Query + Form + Hotkeys).
- Toasts: **`@base-ui/react/toast`** vía `src/components/ui/toast.tsx`. **Prohibido instalar `sonner`** aunque un bloque del registry ReUI lo declare como dependencia — reescribir ese import al vendorizar.

#### Total en vivo compartido entre secciones del form (obligatorio) — INC-016

Dos secciones **hermanas** de `QuoteFormBody` (`QuoteFormBreakdownSection` / `PaymentPlanSection` / `QuoteFormTotals`) cada una con su propio `useState` local, sincronizado hacia el form vía `form.setFieldValue(...)` y leído por las otras vía `form.Subscribe`, es un patrón frágil: cualquier función intermedia que filtre/transforme el valor antes de persistirlo (ej. `tablesToItems` descarta filas con `name` vacío para el guardado) hace que **lo que se lee de vuelta no sea lo que se ve en pantalla** — un ítem con precio pero sin "Concepto" aún escrito desaparecía silenciosamente del total, sin ningún error visible (INC-016).

Regla: cuando dos o más secciones del form necesitan el **mismo número derivado en vivo** (ej. el total del desglose), la fuente de verdad es un **store Zustand** (`src/shared/stores/quote-breakdown-store.ts`), no una relectura del campo persistido del form:

1. La sección dueña del dato (`breakdown-section.tsx`) empuja al store en un `useEffect` sobre su estado local (corre en mount + en cada edición) — **no** dentro del handler de guardado, para no acoplar el número en vivo al filtro de persistencia.
2. Las secciones lectoras (`payment-plan-section.tsx`, `quote-form-totals.tsx`) leen del store con un selector (`useQuoteBreakdownStore((s) => s.lines)`), nunca vuelven a derivar el total a mano — un solo cómputo (`computeDocumentTotals` / `computeLineTotal`) reusado en todos los consumidores, no una segunda implementación paralela del mismo cálculo.
3. `form.Subscribe` sigue siendo correcto para campos **escalares simples** del propio form (`documentDiscount`, etc.) — el problema no es `form.Subscribe` en sí, es una función de filtrado entre el `set` y el `get` de un campo compuesto.

#### Nunca condicionar la forma del árbol de un input por su propio valor — INC-017

Envolver condicionalmente un input con una estructura DIFERENTE según su propio valor (ej. `if (!hint) return children; return <Tooltip><Trigger>{children}</Trigger></Tooltip>;`) hace que React desmonte/remonte el input cada vez que la condición cruza el umbral mientras el usuario escribe, perdiendo el foco a mitad de tipeo. El wrapper (`Tooltip`/`TooltipTrigger`) **siempre** se monta igual; solo el contenido interno (`TooltipContent`, que es portal — no ancestro del input) se condiciona. Mismo principio que el bug de `QuantityNumberField` pasando `value ?? undefined` (alternaba controlled/uncontrolled): la forma del árbol de un control controlado no puede depender de su propio valor.

#### Hidratación SSR — INC-020

Un Client Component hidratado **no puede** producir `id` / `aria-*` distintos entre el HTML del servidor y el primer render del cliente. Error típico: `A tree hydrated but some attributes of the server rendered HTML didn't match` (`data-value`, `id`, `aria-describedby`).

**Prohibido** para keys/`id` de UI en rutas SSR:

1. `Math.random()` / `Date.now()` / contadores de **módulo** (sobreviven entre requests en Node y el cliente arranca en 0).
2. Reutilizar el mismo prefijo de key entre listas distintas (notas vs features).
3. Montar `@dnd-kit` `DndContext` **sin** `id={useId()}` — dnd-kit usa `useUniqueId("DndDescribedBy")` (contador de módulo) y pinta `aria-describedby="DndDescribedBy-N"` distinto en cada request (`DndDescribedBy-3` vs `DndDescribedBy-0`).

**Correcto:** `React.useId()` (estable server/client) o un contador determinístico **por prefijo** reseteable en tests (`createSortableItemKey`). Todo `DndContext` en `kanban.tsx` / `sortable.tsx` **debe** pasar `id={useId()}`.

### 1g. Tablas y paginación (obligatorio)

Un solo sistema de tablas y un solo sistema de paginación. **Prohibido** crear una segunda implementación de cualquiera de los dos.

**Tablas**

1. Toda tabla con **orden, filtro, selección o paginación** usa **TanStack Table v9** vía `src/shared/table/create-table.ts` + el chrome compartido `EntityDataGrid` (`src/shared/table/entity-data-grid/`), montado sobre los primitivos ReUI de `src/components/reui/data-grid/`.
2. El bundle de features es **uno solo** (`dataGridFeatures` de `src/components/reui/data-grid/data-grid.tsx`, reexportado por `create-table.ts`). **Prohibido** llamar a `tableFeatures({...})` por feature o declarar un bundle paralelo — los componentes del DataGrid están tipados contra ese bundle.
3. Tablas de **solo lectura sin interacción** (p. ej. ítems de un documento, donde el orden de línea es semántico) usan shadcn `Table` con el mismo lenguaje visual del DataGrid. **No** se les mete TanStack ni sort "porque sí".
4. Números: `font-mono tabular-nums`. Headers: `text-muted-foreground`. El orden activo **nunca** se indica solo por color: icono + `aria-sort`.
   4b. **Errores en inputs de tabla (obligatorio):** `TableInputErrorTooltip` (`src/shared/table/table-input-error-tooltip.tsx`). Icono `CircleAlert` a la derecha del control; el mensaje (y un `hint` opcional) va en un **popover / toggletip** (`bg-card`, `border-l-4 border-l-destructive`) para **no hinchar la fila**. Base UI **desactiva Tooltip en touch** — no usar `Tooltip` aquí. Gestos: **tap/click** al icono (queda abierto hasta tap fuera o Escape), **hover** en puntero fino (`openOnHover`), y **foco** del input inválido (tras submit, `focusFirstInvalidControl` enfoca el primer `[aria-invalid=true]`). Hit area del icono ≥44px. `aria-invalid` en el input. **Prohibido** `FieldError` visible debajo del input en celdas/headers de tabla. `FormField` + `FieldError` siguen siendo el shell de páginas, sheets y cards.

**Paginación (backend)**

5. **Todo** endpoint que lista **extiende** `src/shared/pagination/`. Contrato de respuesta fijo: `{ data, meta: { page, perPage, total, totalPages, hasNextPage, hasPreviousPage } }`.
6. **Prohibido** parsear `page` / `perPage` / `limit` / `sort` a mano en un controller, y prohibido inventar otro sobre de respuesta. Los query params se parsean con `parseListQuery` y el schema del módulo se construye con `createListQuerySchema`.
7. `sort` siempre contra una **allowlist** de campos por entidad — nunca interpolar el campo recibido en el `orderBy` de Prisma.
8. El filtrado por estado **calculado** (p. ej. `expired`) se resuelve como predicado SQL en el `where`, **no** filtrando en memoria después del fetch: con paginación eso hace que `count()` mienta.

**Filtro / orden / búsqueda**

9. **Prohibido** traer el dataset completo y filtrarlo/buscarlo en cliente. Búsqueda, filtro y orden van al servidor.
10. La query key de TanStack Query incluye `page`, `perPage`, `sort`, `order`, `search`, chips (`phone`, `taxId`, `status`, `createdFrom`, `createdTo`) y el tab; usar `placeholderData: keepPreviousData` para que la tabla no parpadee al paginar.
11. El estado del listado vive en la **URL** (`nuqs`) para que sea compartible y sobreviva al refresh.

**Móvil**

12. Listados: **cards apiladas < `md`, DataGrid ≥ `md`** (slot `mobileView` de `EntityDataGrid`). Nunca scroll horizontal en móvil.

**Alto del cuerpo**

13. El cuerpo de la grilla **crece con las filas** (sin `h-[32rem]`). `keepPreviousData` evita el parpadeo de datos.
14. **Prohibido** desmontar el `EntityDataGrid` cuando la búsqueda no arroja resultados. El "sin coincidencias" se pinta **dentro** de la grilla (`emptyMessage`). Solo el **estado cero real** (sin registros y sin filtros ni búsqueda) reemplaza la grilla por el empty state con CTA.
15. El estado de carga inicial va **dentro** de la grilla (`isLoading` + `loadingMode="skeleton"`), no como un bloque de skeletons aparte de otro alto.

**Anatomía del card (obligatorio)**

16. **Doble `Card` sin `CardHeader`:** nada de título ni descripción tipo “Renewals Review” dentro del card. Outer: tabs de estado + ReUI `Filters` (búsqueda, teléfono, NIT, estado select, rango de fechas) + Limpiar si hay chips activos | Columnas | CTA `+ Nuevo…`. Inner: `CardContent p-0.75` sin separator encima. Header de columnas con el mismo fondo que las filas (`bg-muted/90`). `CardFooter` lleva la paginación.
17. **Tabs** controlan `tab`. **Filters** controlan `search` (siempre visible), `phone`, `taxId`, `status` y `createdFrom`/`createdTo`. Cambiar tab/filtro resetea `page` a 1.
18. El CTA de creación vive en el **toolbar del card outer** (`createAction` de `EntityDataGrid`), no encima de la página ni en un header con título. Un componente que solo envuelve ese botón es un pasamanos (§1f): montarlo inline en la vista.
19. **Un solo componente para "card con header/título/descripción/acción/contenido/footer": `Frame`.** `src/components/reui/frame.tsx` (ReUI `c-frame-1`, instalado con `pnpm dlx shadcn@latest add @reui/c-frame-1` — código vendorizado, no se edita salvo mapear tokens/imports, ver §1e). `SectionCard` (envoltorio propio sobre `Card`) existió brevemente y se **eliminó** — `Frame` ya cubre ambos casos, no hace falta un segundo sistema:
    - **Header simple (título + descripción):** `FrameHeader><FrameTitle/><FrameDescription/></FrameHeader>`. `FormSection` (`shared/forms/section/form-section/`) es el consumidor de referencia.
    - **Header combinado/interactivo (tabs + filtros + CTA, o ícono + input de título + botones):** `FrameHeader` acepta **cualquier `ReactNode`** como children — no está limitado a `FrameTitle`/`FrameDescription`. Pasar el JSX completo directo. `EntityDataGrid`, `EntityDataGridFallback`, `BreakdownCard` y el `FeatureCard` de cotizaciones son los consumidores de referencia. Ídem `FrameFooter`.
    - **Prohibido** reinventar esta anatomía a mano (div con `border+bg-card+shadow`, o duplicar tabs+toolbar+Frame en otro archivo — ver `EntityDataGridFallback`, que reusa la misma composición que `EntityDataGrid` en vez de reimplementar su chrome) — componer `Frame`.
    - **"Card dentro de card"** es `FramePanel` (real, `border`+`bg-(--frame-panel-bg)`+`shadow-xs` — ya viene así, no hace falta agregar `shadow-xs` a mano) dentro de `Frame` con `stacked` (header y panel leen como un solo bloque, sin gap). `spacing="sm"` para densidad de formulario/card individual.
    - **Cuando la "doble card" no aplica siempre** (ej. tabla: desktop quiere card interior, mobile no) **no** se usa `FramePanel` para ese slot — `FramePanel` es incondicional, envolvería ambas ramas por igual. En su lugar: `Frame` con `dense` (header/contenido/footer flush, sin gap) + un `<div>` plano como slot de contenido, y cada rama (mobile/desktop) decide su propia `Card` — `EntityDataGridTablePane` es el consumidor de referencia (prop `nested` propia, nada que ver con `Frame`).
    - Al usar `Frame` para reemplazar el look plano de shadcn `Card` (sin el tinte `bg-muted/50` del outer, ej. tablas), pisar el color con `className="bg-card"` en el `Frame` — el fondo/color de una sección existente **no cambia** solo por migrar a `Frame`.
    - Un `<Separator>` (`src/components/ui/separator.tsx`) como hijo directo de `FrameHeader`/`FrameFooter` sangra de borde a borde solo si ese header/footer tiene `p-0` (override manual — su default trae padding vía `--frame-panel-header-px/py`); con `p-0` el separator ya es full-width sin trucos extra.

### 1e. Límite de tamaño de archivo (obligatorio)

**Ningún archivo del repo puede superar 250 líneas** (contando todo el archivo).

Si un archivo llega a **> 250 líneas** (o el cambio actual lo empujaría por encima):

1. **No** seguir añadiendo lógica ahí.
2. **Refactorizar** primero (skill `/refactor` + reglas 1 / 1b / DRY): extract method/module, separar concerns, **carpetas por dominio** (2+ implementaciones del mismo subdomain → subcarpeta; singles planos — ver sección dedicada).
3. Preservar comportamiento; pasos pequeños; tests verdes.
4. Preferir reutilizar `shared/`, shadcn y librerías del stack antes de inventar.

Excepciones (solo si no hay alternativa razonable):

- Artefactos generados (`src/generated/`, lockfiles, migraciones SQL ya aplicadas).
- Config monolítica exigida por herramienta (`package.json`, etc.) — no aplica a componentes/servicios/UI propios.
- **Código vendorizado** traído por el CLI de shadcn/ReUI (`src/components/reui/**`, `src/components/ui/**`): se trata como dependencia, no como código propio. No se edita salvo adaptar imports al repo (p. ej. `sonner` → `ui/toast`) y mapear colores a tokens. Los wrappers propios que lo consumen (`src/shared/**`) **sí** cumplen las 250 líneas.

Definition of Done incluye: ningún archivo tocado o nuevo en `src/` (ni docs/código propio) queda **> 250 líneas**.

### 2. TDD

Rojo → verde → refactor. Vitest obligatorio. Bugs → regresión.

### 3. Validaciones antes de finalizar

```bash
pnpm validate
```

### 4. Clean Architecture

Dependencias hacia el dominio. Capas: types → services → controllers / UI.

### 5. Feature-based + componentes por rol

```text
src/
├── app/
├── proxy.ts
├── components/ui/             # shadcn
├── lib/                       # utils, prisma
├── modules/{auth,pdf}/        # libs/components por dominio (ver “Carpetas por dominio”)
├── shared/                    # providers, forms, stores, table, theme, config
└── generated/                 # gitignored
prisma/
docker/
.github/
```

PDF components (ejemplo de nombres prácticos, **no** Atomic Design):

```text
modules/pdf/components/
├── primitives/   # block, icons, table, section, info-card
├── blocks/       # data-table, feature-card, payment-methods, …
├── sections/     # client-info, billing-table, payment-footer, …
└── templates/    # quote-template, collection-template
```

Dentro de cada módulo: si hay 2+ implementaciones del mismo subdomain → subcarpeta; singles planos. Ver sección **Carpetas por dominio**.

### 6–11. shared/, SOLID, DRY, constantes, revisar antes de crear

shadcn en `src/components/ui`. Sin magia hardcodeada. DRY: refactor > copy-paste.

**`cn()` (obligatorio):** toda vez que un `className` combine, condicione o pueda necesitar override, usar `cn()` de `src/lib/utils.ts` (`clsx` + `twMerge`) — nunca template literals, concatenación (`+`), o un ternario devolviendo string/`undefined` a mano.

```tsx
// Incorrecto
className={reveal ? undefined : 'invisible'}
className={`flex ${isLoading ? 'opacity-50' : ''}`}

// Correcto
className={cn(!reveal && 'invisible')}
className={cn('flex', isLoading && 'opacity-50')}
```

Un literal estático que **nunca** se combina con otra clase (ej. una constante de solo un valor fijo, sin props ni condición) no necesita `cn()` — no es sobreingeniería (§13) envolverlo si el componente ya recibe un `className` prop que se le vaya a mergear después (patrón shadcn: `cn(baseClasses, className)`), pero si es un string 100% fijo sin ningún consumidor de override, dejarlo tal cual.

### 12. Incidentes

`docs/incidents.md`.

### 13. Simplicidad

Sin sobreingeniería.

### 14. Definition of Done

Funciona · tests · lint · `check:domain-folders` · typecheck · build · migraciones Prisma en sync · mobile-first · DESIGN.md respetado (tokens, no hex) · formularios: `noValidate` + `FormField` + Zod ES + `FieldError` (INC-005) · carpetas por dominio (INC-007) · archivos ≤250 líneas (si no → `/refactor`) · sin pasamanos de ruta (INC-011) · sin pasamanos de control (`Ghost*Cell` / wrapper que solo reenvía `variant`/`underline`, INC-015) · tablas y paginación por el sistema único §1g, sin filtrado en cliente sobre el dataset completo (INC-012) · sin `any` · sin unused · docs/incidentes · schema cumple [`docs/database-design.md`](docs/database-design.md) · sin `Decimal` cruzando un límite de serialización (fuera de `shared/money`, dinero siempre viaja como string).

---

## Auth

- Server: `src/modules/auth/services/auth.ts`
- Client: `src/modules/auth/services/auth-client.ts`
- Route: `/api/auth/[...all]`
- UI: `/sign-in`, `/sign-up`, `/dashboard`

## PDF

Puppeteer + Chromium (`CHROME_PATH`). CSS: `pnpm build:pdf-css`.

## Security

No commitear secretos. Validar con Zod. Sesión real en server.
