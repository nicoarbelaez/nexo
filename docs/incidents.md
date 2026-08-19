# Incidentes

Registro de problemas, causas raíz y prevenciones. Ver regla 12 en `AGENTS.md`.

## INC-001

**Problema:** `AGENTS.md` no contenía reglas de arquitectura, TDD ni Definition of Done; el agente carecía de criterios obligatorios.

**Fecha:** 2026-08-09

**Causa:** Documentación de agente mínima (solo nota de Next.js).

**Impacto:** Riesgo de reinventar soluciones, omitir tests y acumular deuda sin criterios de “done”.

**Solución:** Reescritura de `AGENTS.md` con las 14 reglas obligatorias, estructura feature-based, Atomic Design, SOLID y gate `pnpm validate`.

**Prevención:** Mantener `AGENTS.md` y este archivo al día en cada cambio de proceso o incidente.

**Estado:** cerrado

## INC-020

**Problema:** Error de hidratación en `/quotes/new` (`A tree hydrated but some attributes ... didn't match`). Primero `data-value`/`id` (`item-1-cqx72w` vs `item-1-vkwk5f`); después, con keys ya estables, `aria-describedby="DndDescribedBy-3"` (servidor) vs `DndDescribedBy-0` (cliente).

**Fecha:** 2026-08-18

**Causa:**

1. Keys UI de listas reordenables con `Math.random()` / contador global compartido entre secciones (`createSortableItemKey`, `createBreakdownKey`, `createPaymentPlanKey`).
2. `@dnd-kit/core` `DndContext` sin `id`: internamente `useUniqueId("DndDescribedBy")` es un **contador de módulo**. En Node el módulo sobrevive entre requests (3, 4, 5…) y el cliente siempre arranca en 0.

**Impacto:** Warnings de React/Next en consola; riesgo de `id`/`aria-*` inconsistentes en DnD (Kanban de notas/features).

**Solución:**

1. Keys determinísticas por prefijo (sin `Math.random()`):
   - `src/shared/forms/sortable-item-list/sortable-item-key.ts`
   - `item-keys.ts` (breakdown) y `payment-plan-keys.ts`
2. Prefijos distintos por lista: notas `notes-item`, features `feature-item` (`keyPrefix` en `SortableItemList` / `sortable-item-ops`).
3. Generación de keys del composer basada en el estado actual del arreglo (max sufijo + 1), no en contadores globales de módulo; así el primer render SSR y el primer render cliente producen el mismo key set (`notes-item-1`, etc.).
4. `id={useId()}` en **todo** `DndContext`:
   - `src/components/reui/kanban.tsx`
   - `src/components/reui/sortable.tsx`
     Así `aria-describedby` usa el id de React (estable SSR/cliente) en vez de `DndDescribedBy-N`.

**Prevención:** `AGENTS.md` §1c «Hidratación SSR — INC-020». Prohibido `Math.random()`/`Date.now()`/contadores de módulo para `id`/keys de UI en SSR. Todo `DndContext` nuevo **debe** pasar `id={useId()}` y toda key inicial de listas SSR debe salir de funciones puras basadas en el estado (no de estado global de módulo).

**Estado:** cerrado

## INC-002

**Problema:** Estructura legacy (`pdf/`, `lib/`, `app/` en raíz) no cumplía feature-based + Atomic Design; sin auth ni mobile-first documentado.

**Fecha:** 2026-08-09

**Causa:** Arranque del proyecto sin módulos `src/modules` / `src/shared` ni Better Auth.

**Impacto:** Difícil escalar, autenticación ausente, riesgo de UI desktop-first.

**Solución:** Migración a `src/modules/{pdf,auth}` + `src/shared`, Better Auth + Prisma + PostgreSQL, ESLint estricto (ban `any`, unused), regla mobile-first en AGENTS.

**Prevención:** Toda feature nueva solo bajo `src/modules/<feature>` con TDD y `pnpm validate`.

**Estado:** cerrado

## INC-003

**Problema:** Faltaba infra local reproducible (Postgres/Redis), imagen de producción y CI de PRs con validación de migraciones.

**Fecha:** 2026-08-09

**Causa:** Proyecto aún en bootstrap sin Docker/CI.

**Impacto:** Riesgo de drift schema/prod y onboarding lento.

**Solución:** `docker-compose` (pgvector:pg17 + Redis), Dockerfile standalone+Chromium, CI GitHub Actions, scripts `db:*`, política estricta de migraciones Prisma (sin `db push`).

**Prevención:** DoD exige migraciones en sync; CI falla con drift o DDL destructivo sin `-- destructive: approved`.

**Estado:** cerrado

## INC-004

**Problema:** Se crearon dos implementaciones del mismo control de tema (`AuthThemeToggle` en `modules/auth` y `ThemeTogglerButton` de animate-ui), violando DRY / “refactor antes de crear”.

**Fecha:** 2026-08-10

**Causa:** Feature nueva (sidebar) reutilizó un wrapper animate-ui distinto al toggle ya existente en auth, en lugar de extraer un único componente a `shared/theme`.

**Impacto:** Comportamiento/ARIA/hidratación inconsistentes; deuda y confusión sobre cuál usar.

**Solución:** Un solo `ThemeToggle` (+ `ThemeToggleBubble`) en `src/shared/theme/`. Eliminados `auth-theme-toggle*`, `animate-ui/.../theme-toggler.tsx`. Auth layout y sidebar consumen el mismo componente.

**Prevención:**

1. Antes de crear UI: `Grep` / buscar en `src/shared`, `src/components/ui` y módulos (regla 1b AGENTS).
2. Tema/apariencia **solo** en `src/shared/theme/` — nunca forks en `modules/auth` u otros.
3. Si hay solape: refactorizar al shared primero; no duplicar “por ahora”.
4. DoD: no mergear un segundo componente que haga lo mismo que uno existente.

**Estado:** cerrado

## INC-005

**Problema:** Formularios de entidad (clientes) reinventaron labels/errores: texto “(opcional)” en lugar de `FieldLabel required` (`*` rojo); sin `FormField`; sin `<form noValidate>` → el `required` HTML mostraba el popup nativo del navegador y **no** llegaba Zod / `FieldError`; footer del Sheet en columna.

**Fecha:** 2026-08-10

**Causa:** No se reutilizó el contrato ya existente en auth (`sign-in-form.tsx`: `noValidate` + `FieldLabel required` + `FieldError` + `toFieldErrors` + Zod ES).

**Impacto:** UX rota (tooltip nativo en inglés/navegador, sin mensajes bajo el campo); inconsistencia visual; deuda y repetición del mismo fallo.

**Solución:**

1. Shell canónico `FormField` + `fieldHasError` / `toFieldErrors`.
2. `noValidate` en sheets/forms; mensajes en schema Zod (español).
3. Opcional = omitir `required` (nunca “(opcional)” en el label).
4. `SheetFooter` default `flex-row`.
5. Contrato escrito en `AGENTS.md` §1c (checklist INC-005) y `DESIGN.md` → Form.

**Prevención:**

1. Antes de cualquier form nuevo: copiar el checklist §1c / tabla Form en DESIGN — no improvisar.
2. Referencias obligatorias: `sign-in-form.tsx`, `client-form/client-form-sheet.tsx`, `src/shared/forms/field/form-field.tsx`.
3. DoD: form sin `noValidate` + `FormField` + Zod ES + `FieldError` = **no done**.
4. Si se ve popup nativo al submit → falta `noValidate` (regresión INC-005).

**Estado:** cerrado

## INC-006

**Problema:** En móvil, el `AppHeader` fijo (`z-60`) tapaba el título del Sheet de crear/editar cliente (`z-50`). El `SidebarTrigger` / burger usaba `size-11` (44×44) y se veía demasiado ancho vs el default `icon-sm`.

**Fecha:** 2026-08-10

**Causa:** Misma capa z-index para sidebar drawer (debe vivir bajo el header) y sheets modales de formulario; override visual del trigger con `size-11`.

**Impacto:** Header “Nuevo cliente” ilegible detrás del navbar; chrome del sidebar inconsistente.

**Solución:**

1. Sheet modal default `z-[70]` (overlay + content). Sidebar móvil mantiene `z-50` + offset bajo header.
2. Burger / `SidebarTrigger` vuelven a `size="icon-sm"` (sin `size-11`).

**Prevención:** Documentado en `DESIGN.md` Form → Stacking y App shell. No bajar sheets de entidad a `z-50`. `AppHeader` móvil `z-60`; drawer de nav `z-50` bajo `--header-height`.

**Estado:** cerrado

## INC-007

**Problema:** Se añadieron archivos del mismo subdominio en plano (`shared/forms/password-*`, `option-*`, `field-*`/`form-field`, clients `client-form-*` / `client-detail-*` / `clients-*`, etc.), violando **Carpetas por dominio** en `AGENTS.md`.

**Fecha:** 2026-08-10

**Causa:** La regla se interpretó como “solo auth / código nuevo” y no se aplicó al tocar `shared/forms` ni clients; no había gate automático.

**Impacto:** Carpetas mezcladas, imports difíciles de navegar, deuda estructural recurrente.

**Solución:**

1. Refactor a subcarpetas: `forms/{password,option,field,formatted-input}/`, `clients/components/{client-form,client-detail,clients}/`, `ui/password/`, `pdf/.../payment/`.
2. Gate `pnpm check:domain-folders` + paso en CI y en `pnpm validate`.
3. AGENTS: regla aplica a **todo** `src/`; ejemplos actualizados.

**Prevención:**

1. Antes de crear el 2.º archivo de un dominio → mover ambos a subcarpeta en el mismo cambio.
2. `pnpm check:domain-folders` debe pasar (CI + validate).
3. DoD incluye carpetas por dominio (INC-007).

**Estado:** cerrado

## INC-008

**Problema:** `/quotes` falló en runtime con (1) `GET /api/quotes` → 500 (`Cannot read properties of undefined (reading 'findMany')` sobre `prisma.document`) y (2) warning Base UI `nativeButton` en `QuotesPageHeader` (`Button` + `Link` vía `render`). Ningún test de la entrega `documents-quotes` lo detectó.

**Fecha:** 2026-08-12

**Causa:**

1. Singleton `globalThis.prisma` de Next/HMR creado **antes** de `pnpm db:generate` / migración `Document` → el cliente en memoria no tenía el delegate `document`.
2. Base UI `Button` default `nativeButton=true`; al usar `render={<Link />}` el host es `<a>`, no `<button>`.
3. TDD insuficiente: solo unit tests de dominio (totales/status/service mockeado); sin regresión de contrato UI `Button`+`Link` ni assert de delegates Prisma / smoke del list API.

**Impacto:** Lista de cotizaciones inutilizable; error de a11y en consola; falsa confianza de `pnpm validate` verde.

**Solución:**

1. `src/lib/prisma-delegates.ts` + `prisma.ts` invalidan singleton stale y `assertPrismaDelegates`.
2. `DocumentRepository` falla rápido si falta `document`.
3. `buttonLinkProps` (`nativeButton: false`) en todos los `Button`+`Link`; gate Vitest `button-link-props.test.ts`.
4. Tests: `prisma-delegates.test.ts`, `document-repository.test.ts` (stale client).

**Prevención:**

1. Tras cualquier cambio de `schema.prisma`: `pnpm db:migrate:dev` / `db:generate` **y reiniciar** `pnpm dev` (no confiar solo en HMR).
2. Todo `Button` con `render={<Link />}` → `{...buttonLinkProps}` (INC-008 gate en Vitest).
3. Features CRUD nuevas: además de mocks de service, incluir al menos (a) assert de delegates/repo fail-fast y (b) regresión de contratos UI críticos (nativeButton, forms INC-005).
4. No marcar DoD TDD solo con “tests verdes” si no hay cobertura del path HTTP/UI que el usuario usa.

**Estado:** abierto → mitigado en código; reinicio de `pnpm dev` requerido en entornos con singleton viejo.

## INC-009

**Problema:** Copy de UI con jerga de implementación (`Validación compartida con el API. NIT con dígito verificador DIAN.`, `soft-delete`, restaurar “desde el API”).

**Fecha:** 2026-08-13

**Causa:** Descripciones de Sheet/diálogos escritas para el agente o el desarrollador, no para el usuario de Nexo.

**Impacto:** El usuario ve detalles irrelevantes; no entiende qué hacer ni qué ocurre.

**Solución:** Copy de producto (qué completa o qué pasa). Títulos/descripciones visibles nunca mencionan API, Zod, schemas, DIAN, soft-delete ni huérfanos.

**Prevención:** `DESIGN.md` Form + checklist INC-005 fila 8. Si un string no lo diría un freelancer en voz alta, no va en la UI.

**Estado:** cerrado

## INC-010

**Problema:** Títulos estáticos de lista (`Clientes`, `Cotizaciones`) vivían dentro de árboles `'use client'` (hidrataban JS innecesario). Headers de clientes/cotizaciones y empty states estaban duplicados. `resolveNavPageTitle` quedó muerto tras breadcrumbs. Toasts de cliente hablaban de “soft-delete” (INC-009). Archivos de dominio propio rozaban o superaban 250 líneas.

**Fecha:** 2026-08-14

**Causa:** Conveniencia de meter el H1 junto al buscador interactivo; copy de listados pegado por feature; resolver de título no se eliminó al introducir crumbs; validación de upload y URL de storage embebidas en hooks/servicios.

**Impacto:** Más JS en el cliente; drift de copy; deuda de tamaño; jerga en UI.

**Solución:**

1. `EntityListHeading` / `EntityListFrame` (RSC) + `EntityListToolbar` (isla cliente). Copy de lista en `app-nav.description`.
2. `EntityEmptyState` compartido.
3. Eliminado `resolve-nav-page-title`. Crumbs serializables; iconos vía `navIconForHref`.
4. `/quotes/new` y `/quotes/[id]/edit` son páginas servidor (`searchParams`/`params` async); el formulario es cliente.
5. Extraído `validateUploadFile`, `storageKeyFromPublicUrl`, `filterQuotesBySearch`, `SignUpPasswordFields`.
6. Toast de archivo: “El registro quedó archivado.” (sin soft-delete).

**Prevención:**

1. Título que no cambia → Server Component. `'use client'` solo para input, menú, query o crumbs dinámicos.
2. Antes de un segundo header/empty de lista → `src/shared/lists/`.
3. DTO de navegación sin componentes React (serializable).
4. Archivo de dominio >250 líneas → extraer en el mismo cambio (no partir `sidebar.tsx` shadcn ni PDF Puppeteer sin tests de render).
5. Copy visible: checklist INC-009.

**Estado:** cerrado (excepciones abiertas: `src/components/ui/sidebar.tsx`, primitivos PDF `table`/`data-table`/`icons` >250 — vendor/PDF).

## INC-011

**Problema:** Se creó `edit-quote-view.tsx` solo para que `quotes/[id]/edit/page.tsx` pudiera `await params` y pintar un cliente. El view no se reutilizaba y **repetía** el `useQuery` de `QuoteFormPage`.

**Fecha:** 2026-08-14

**Causa:** Confundir “página servidor delgada” (correcto) con “archivo extra en modules por cada ruta” (incorrecto). Next 16 `params` Promise no obliga un wrapper de dominio.

**Impacto:** Más archivos, doble fetch, más difícil de seguir.

**Solución:** Borrar el pasamanos. `page.tsx` → `<QuoteFormPage mode="edit" quoteId={id} />`. El aviso de documento emitido vive en `QuoteFormPage` (un solo fetch).

**Prevención:** `AGENTS.md` §1f + `DESIGN.md` App shell → Rutas. Antes de un `*-view` nuevo: ¿tiene UI propia o solo reenvía? Si solo reenvía → no crear. DoD: INC-011.

**Estado:** cerrado

## INC-012

**Problema:** Cuatro implementaciones divergentes de "listado" y **cero paginación**. `/clients` era un grid de cards sin tabla; `/quotes` tenía `quotes-table.tsx` sobre TanStack v9 pero con `appTableFeatures = tableFeatures({})` (bundle vacío, sin sort ni paginación) **más** una card list paralela; `/quotes/[id]` renderizaba `<TableHead>` hardcodeados sin abstracción. `GET /api/clients` y `GET /api/quotes` devolvían el **dataset completo** y la búsqueda/filtro se hacía en cliente sobre el array entero (`filterClientsBySearch`, `filterQuotesBySearch`).

**Fecha:** 2026-08-14

**Causa:** Los listados nacieron pequeños y "todo en cliente" alcanzaba. `create-table.ts` dejó el bundle de features vacío con un TODO (`"Extend per feature ... don't fork"`) que nunca se completó, así que cada pantalla resolvió lo suyo. Nadie definió un contrato de paginación, por lo que no había de dónde extender.

**Impacto:** Coste O(n) por render y por request que crece sin techo con los datos del usuario; sin orden ni paginación; cuatro sitios donde arreglar el mismo bug; `document-service.ts` filtraba el estado calculado (`expired`/`sent`) en memoria tras traer todo, lo que además impedía paginar sin que el `count()` mintiera.

**Solución:**

1. `src/shared/pagination/` — núcleo único: `createListQuerySchema`, `parseListQuery`, `toPrismaPage`, `buildOrderBy` (con allowlist), `buildPaginatedResult`. Contrato `{ data, meta }`.
2. Repositorios con `listPage()` (`findMany` + `count` en una transacción); búsqueda como `where` de Prisma.
3. Estado calculado bajado a predicado SQL (test de caracterización primero).
4. `src/shared/table/entity-data-grid/` — un solo chrome de tabla sobre los primitivos ReUI vendorizados; `create-table.ts` reexporta el **único** bundle `dataGridFeatures`.
5. Cards < `md` / DataGrid ≥ `md` vía el slot `mobileView`; estado del listado en la URL con `nuqs`.
6. Índice `@@index([ownerUserId, createdAt])` en `Document` (Client ya lo tenía).

**Prevención:** `AGENTS.md` §1g (sistema único de tablas y paginación). Antes de escribir una tabla o un endpoint que lista: ¿extiende `src/shared/pagination/` y `EntityDataGrid`? Si no, no se crea. Prohibido `tableFeatures({...})` por feature, prohibido parsear `page`/`sort` a mano, prohibido filtrar el dataset completo en cliente. DoD: INC-012.

**Estado:** abierto

## INC-013

**Problema:** En el filtro de la lista de clientes, elegir el operador "no es" (status) o "no contiene" (búsqueda/teléfono/NIT) no tenía ningún efecto: los resultados eran idénticos a "es"/"contiene". El dropdown de operador también exponía `isAnyOf`, `before`, `after`, `empty`, etc. para todos los campos, ninguno implementado en el backend.

**Fecha:** 2026-08-16

**Causa:** `filtersToListQuery`/`listQueryToFilters` (`src/shared/table/entity-data-grid/list-filters-query.ts`) solo leían `values` del chip de filtro y descartaban `operator`. `ListFilterQuery` no tenía campo de operador. Los where-builders (`client-field-where.ts`, `client-search-where.ts`) siempre construían `contains`/`equals` (positivo) en Prisma, nunca negado. Ningún test ejercitaba la semántica de negación, así que nada detectó que el operador se perdía entre la UI y la query.

**Impacto:** Filtro roto en silencio: el usuario podía pensar que estaba excluyendo clientes activos o números de teléfono y en realidad seguía viendo exactamente los mismos resultados que con el operador positivo. `document-field-where.ts` además duplicaba línea por línea la misma lógica de `client-field-where.ts` (dígitos + contains + rango de `createdAt`).

**Solución:**

1. `src/shared/table/entity-data-grid/filter-operator.ts` — única fuente de verdad de los operadores realmente implementados (`contains`/`notContains` para texto, `is`/`isNot` para select, `between` para rango de fecha).
2. `list-filter-fields.tsx` restringe el dropdown de cada campo (`search`, `phone`, `taxId`, `status`) a esos operadores vía `FilterFieldConfig.operators` — ya no se exponen `isAnyOf`/`before`/`after`/`empty` sin implementación.
3. `ListFilterQuery` (+ `list-filter-url-patch.ts`, deeplink parsers de `shared/deeplink/parsers.ts`, `pagination-schema.ts`, `schemas/client.ts`) transportan el operador (`searchOp`/`phoneOp`/`taxIdOp`/`statusOp`) de punta a punta: UI → URL → Zod → `ClientListPageFilter`/`ClientStatusCountsFilter` → Prisma.
4. `src/shared/table/entity-data-grid/entity-field-where.ts` — helper único de "campo de texto solo dígitos, contains-o-no, más rango de `createdAt`" usado ahora por `client-field-where.ts` **y** `document-field-where.ts` (elimina la duplicación); `client-search-where.ts`/`document-search-where.ts` y el `status` de `client-repository.ts::listPage` ahora sí niegan (`not`/`NOT`) cuando el operador es `notContains`/`isNot`.

**Prevención:**

1. Todo operador de filtro nuevo expuesto en la UI **debe** tener un test de backend que compruebe la semántica real (que "no contiene"/"no es" de verdad excluya filas), no solo la etiqueta traducida — antes de mergear.
2. Ningún archivo debe hardcodear el string de un operador: importar el tipo/constante desde `filter-operator.ts`.
3. Antes de exponer un operador nuevo en `FilterFieldConfig.operators`: confirmar que el where-builder correspondiente ya lo implementa y tiene test (regla ya aplicada arriba).

**Estado:** cerrado (ver corrección/adición en INC-014 — el transporte del operador descrito aquí es correcto, pero `notContains` seguía roto en producción por una causa raíz distinta).

## INC-014

**Problema:**

1. `GET /api/clients?search=Acme&searchOp=notContains` devolvía **0** resultados en vez del complemento esperado (11 de 12 clientes). El bug "se sentía global": afectaba a cualquier campo de texto nullable (`legalName`, `email`, `phone` en `Client`; `client.phone` en `Document`), no solo a `search`.
2. Además, en `/quotes` (y cualquier listado de documentos), elegir "no contiene"/"no es" en los chips de filtro no tenía ningún efecto: los resultados eran idénticos a "contiene"/"es".

**Fecha:** 2026-08-16

**Causa:**

1. **NULL de tres valores en SQL.** `buildClientSearchWhere`/`buildDigitsTextClause` construían `notContains` como `NOT (field ILIKE '%x%')` (vía `NOT: {...}` o `{ not: { contains } }` de Prisma). Para una columna `NULL` esa expresión evalúa a `NULL`, no a `TRUE`, y una fila cuyo predicado `WHERE` es `NULL` se **excluye** del resultado — aunque un campo `NULL` trivialmente "no contiene" el texto buscado. Los 12 clientes de la base de datos real tenían `legalName`/`email` en `NULL`, así que el `AND` de cinco `NOT` per-campo era `NULL` (excluido) para **todas** las filas en cuanto el campo negado era nulo, produciendo 0 resultados. Confirmado reproduciendo contra Postgres real (`prisma.client.count`) antes y después del fix: `countContains('Acme')=1`, `countNotContains('Acme')=0` (bug) → `11` (fix, complementa correctamente con las otras 11 filas). El datasource es Postgres (no SQLite), así que `mode: 'insensitive'` no es la causa.
2. **`searchOp`/`phoneOp`/`taxIdOp`/`statusOp` nunca llegaban al repositorio de documentos.** `ListDocumentsQuerySchema` no declaraba `statusOp` (se perdía al parsear con Zod, que descarta claves desconocidas); `DocumentListPageFilter`/`DocumentStatusCountsFilter` no tenían campos de operador; `listDocumentsPage` no los reenviaba; `DocumentRepository.listPage/countByStatus` llamaban a `buildDocumentSearchWhere(filter.search)` sin operador y `buildDocumentStatusWhere(filter.status, now)` sin soporte de `isNot`. La UI de `/quotes` (`quotes-list-view.tsx`) sí enviaba los operadores en la URL/querystring desde INC-013, pero el backend de documentos los ignoraba por completo.

**Impacto:** Cualquier "no contiene" sobre un campo nullable devolvía (casi) siempre 0 filas en vez del complemento correcto — filtro inutilizable e indistinguible de "no hay resultados". En documentos/cotizaciones, "no contiene"/"no es" no filtraba nada, mismo bug de clase que INC-013 pero nunca corregido en ese módulo.

**Solución:**

1. `buildNullSafeFieldWhere` (`src/shared/table/entity-data-grid/entity-field-where.ts`): para un campo nullable con operador `notContains`, envuelve el `NOT`/`not` en `{ OR: [{ [field]: null }, <clause negada>] }` en vez de negar el campo solo. Usado por `client-field-where.ts` (`phone`) y `document-field-where.ts` (`client.phone`); `taxId`/`taxIdNumber` no es nullable así que mantiene la forma simple.
2. `client-search-where.ts`: la rama `notContains` aplica el mismo `OR [field IS NULL, NOT contains]` para los campos nullable de `SEARCHABLE_FIELDS` (`legalName`, `email`, `phone`); `displayName`/`taxIdNumber` (no nullable) quedan igual.
3. `effective-status-where.ts::buildDocumentStatusWhere` acepta un tercer parámetro `operator` (`SelectFilterOperator`) y envuelve el predicado positivo en `NOT` cuando es `isNot` (sin necesidad de null-safety: `status` es una columna requerida).
4. `ListDocumentsQuerySchema` gana `statusOp` (mismo patrón que `client.ts`); `DocumentListPageFilter`/`DocumentStatusCountsFilter` ganan `searchOp`/`phoneOp`/`taxIdOp`/`statusOp`; `document-repository.ts` y `document-list-query.ts` los reenvían hasta `buildDocumentSearchWhere`/`buildDocumentStatusWhere`/`buildDocumentFieldWhere`.

**Prevención:**

1. Todo `notContains`/negación de Prisma sobre una columna **nullable** debe tratar explícitamente el caso `NULL` (`OR [{ campo: null }, <negación>]`) — nunca `NOT`/`not` a secas. Ver `buildNullSafeFieldWhere` como referencia obligatoria antes de escribir un where-builder nuevo.
2. Todo test de operador de filtro (regla de prevención #1 de INC-013) debe cubrir al menos una fila con el campo relevante en `NULL` cuando la columna es nullable — un test que solo usa filas con el campo poblado no habría detectado este bug.
3. Al extender un filtro de "chip" (`searchOp`/`phoneOp`/`taxIdOp`/`statusOp`) a una entidad nueva: verificar que el operador exista en el schema Zod de esa entidad (no asumir que `createListQuerySchema` lo cubre — `statusOp` es específico de cada entidad, ver `client.ts` vs `document.ts`) y que el tipo del filtro del repositorio lo declare explícitamente; Zod descarta silenciosamente cualquier clave no declarada en el schema.

**Estado:** cerrado

## INC-015

**Problema:** En el desglose de cotización se crearon `GhostTextCell` / `GhostCurrencyCell` / `GhostQuantityCell`: componentes de feature cuya única pega era `underline` (y a veces un `className`) sobre `Input` / `CurrencyInput` / `QuantityNumberField`. El look “ghost + línea abajo” no era una variante del primitive.

**Fecha:** 2026-08-17

**Causa:** Tratar un estilo de celda como componente de dominio en vez de extender `Input` / `InputGroup` (`variant="ghost"` + `underline`). Viola §1b (refactor antes de crear) y el mismo espíritu de INC-011 (pasamanos).

**Impacto:** Tres APIs paralelas para el mismo control; el ghost de `Input` no se usaba; cualquier cambio de chrome había que repetirlo en wrappers.

**Solución:**

1. `underline` (default `false`) en `Input` e `InputGroup` vía `inputChromeClassName` (`src/components/ui/input-chrome.ts`) — borde inferior; lados y arriba transparentes.
2. `CurrencyInput` y `QuantityNumberField` reenvían `variant` + `underline` al chrome (InputGroup / wrap), no a un wrapper de cotización.
3. Las celdas del desglose montan el primitive: `variant="ghost" underline`. Eliminados `Ghost*Cell`.

**Prevención:**

1. Si el cambio es “este input se ve distinto”: **prop del primitive**, no un archivo `*-cell.tsx` que lo envuelve.
2. Extraer componente de celda solo si hay lógica de dominio (≥2 callers **y** más que reenviar props).
3. DoD: sin pasamanos de control (INC-015).

**Estado:** cerrado

## INC-016

**Problema:** El total del "Desglose de la cotización" no llegaba al Plan de pagos ni a la barra Subtotal/IVA/Total del form — se quedaban en `$0` aunque la tarjeta del desglose mostraba el total correcto.

**Fecha:** 2026-08-17

**Causa:** No era un bug de TanStack Form. `tablesToItems` (usada para persistir `items` al form) descarta silenciosamente cualquier fila con `Concepto` (name) vacío — y si una tabla queda sin filas, descarta la tabla entera. `payment-plan-section.tsx` y `quote-form-totals.tsx` leían el total re-derivándolo de ese mismo campo `items` ya filtrado vía `form.Subscribe`, así que un ítem con precio pero sin Concepto aún escrito desaparecía del total sin ningún error visible. Además: tres implementaciones distintas del "total del desglose" (`tableTotal` local de la card, `breakdownItemsTotal` vía `items` persistido, y el cálculo inline de `quote-form-totals.tsx`) podían divergir entre sí.

**Impacto:** Plan de pagos mostraba "Sobran/Faltan" contra una referencia de $0; la barra de totales del form quedaba en $0 mientras se completa el formulario.

**Solución:**

1. Store Zustand `src/shared/stores/quote-breakdown-store.ts` (patrón simple del repo, no class-based) — única fuente de verdad para el total en vivo del desglose (`LineTotalResult[]`).
2. `breakdown-section.tsx` empuja al store en un `useEffect` sobre su estado local (mount + cada edición) — **antes** del filtro de persistencia, no después.
3. `payment-plan-section.tsx` y `quote-form-totals.tsx` leen del store y reusan `computeDocumentTotals`/`computeLineTotal` — una sola implementación del cálculo, no una tercera versión paralela.
4. `form.Subscribe` se mantiene solo para el campo escalar simple (`documentDiscount`), que nunca tuvo este problema.

**Prevención:**

1. Cuando 2+ secciones hermanas de un form necesitan el mismo número derivado en vivo, la fuente de verdad es un store Zustand alimentado por el estado en pantalla — no una relectura del campo ya persistido/filtrado.
2. Un mismo cálculo derivado no se reimplementa por consumidor — un solo lugar, reusado.
3. Test de regresión: `quote-form-breakdown-sync.test.tsx` monta el form real y confirma que un precio unitario sin Concepto aún se refleja en la barra de totales.

## INC-018

**Problema:** Título y Concepto (`quote-form-datos-section.tsx`) se veían con una tipografía distinta a todos los demás inputs de la app.

**Fecha:** 2026-08-18

**Causa:** `MarkdownHighlightInput`/`MarkdownHighlightTextarea` forzaban `font-mono` en ambas capas (overlay + control real) para que el overlay de colores no se desalineara con `**negrita**`/`*cursiva*` (en monospace el ancho de glifo no cambia con el peso/estilo). Esa decisión tipográfica se filtró silenciosamente a cualquier campo que usara el wrapper, sin que nadie lo pidiera.

**Impacto:** Único par de campos del formulario con tipografía distinta — inconsistencia visual notoria, sin ningún pedido de diseño detrás.

**Solución:**

1. `font-sans` (default de la app, Plus Jakarta Sans) en ambas capas — se acepta drift de alineación de unos px en segmentos negrita/cursiva a cambio de tipografía consistente en toda la app.
2. El box-model del overlay ahora se deriva de `inputChromeClassName`/`textareaVariants` (las mismas funciones que usa el control real), no de una clase duplicada a mano — permite reusar el wrapper con `variant`/`underline`/`asInput` distintos (ver items de features, que ahora también usan `MarkdownHighlightTextarea`) sin que el overlay se desalinee.

**Prevención:**

1. Ver regla "Nunca cambiar el estilo de un input sin que se pida" en `AGENTS.md` §1c.
2. Toda decisión tipográfica/box-model de un overlay debe derivarse de la misma función cva/chrome que usa el control real — nunca una constante de clases duplicada a mano.

**Estado:** cerrado

**Estado:** cerrado

## INC-017

**Problema:** Los inputs de porcentaje/monto del Plan de pagos perdían el foco a mitad de tipeo, justo después de agregarles el tooltip de "cuánto falta".

**Fecha:** 2026-08-17

**Causa:** `PaymentPlanCellHint` envolvía el input con `<Tooltip><TooltipTrigger>{children}</TooltipTrigger></Tooltip>` solo cuando había hint que mostrar, y devolvía `children` sin envoltorio cuando no — dos formas de árbol distintas. La condición (`shouldShowPaymentPlanCellHint`) depende del valor de la propia celda, así que cambia en cada tecla; React desmontaba/remontaba el input al cruzar ese umbral, perdiendo el foco. Mismo principio que el bug previo de `QuantityNumberField` (`value ?? undefined` alternando controlled/uncontrolled).

**Impacto:** Imposible escribir un número de más de un dígito sin volver a hacer click en el input.

**Solución:** El wrapper (`Tooltip`/`TooltipTrigger`) monta siempre igual, sin condicionar su presencia; solo `TooltipContent` (portal, no ancestro del input) se condiciona.

**Prevención:**

1. Nunca condicionar la FORMA del árbol que envuelve un input controlado según el propio valor de ese input — solo condicionar contenido portal/hermano, nunca la cadena de ancestros.
2. Test de regresión: `payment-plan-cell-hint-focus.test.tsx` tipea en el input y confirma `document.activeElement` estable cuando la condición del hint cruza el umbral.

## INC-019

**Problema:** `QuoteFormIconSelect`, `QuoteFormCardHeader` y `QuoteFormFeatureItems` vivían en `quote-form-features/` (nombrados como si fueran de "cotizaciones") pero no tenían ninguna lógica de dominio de quotes — eran un select de iconos, un header icono+título y una lista reordenable genéricos.

**Fecha:** 2026-08-18

**Causa:** Se crearon dentro del primer módulo que los necesitó (`quote-form-features`) en vez de en `shared/`, así que su nombre y ubicación quedaron "atrapados" en ese dominio desde el día uno.

**Impacto:** Al construir la sección "Notas" del mismo formulario (que necesita el mismo select de iconos + lista reordenable, fuera del contexto de "features"), quedó expuesto que estos componentes no tenían nada de quote-específico.

**Solución:** Movidos a `shared/forms/icon-select/`, `shared/forms/card-header/`, `shared/forms/sortable-item-list/`; `SortableItemRow` (antes `FeatureItemRow`) cambió su `CheckIcon` hardcodeado por un slot `leadingIcon?: ReactNode` que cada caller decide (Features sigue pasando el mismo `<CheckIcon />` byte-a-byte, Notas pasa un `IconSelect` interactivo).

**Prevención:** Ver regla "Componentes genéricos atrapados en un módulo de dominio" en `AGENTS.md` (después de "Nombres genéricos prohibidos"). Este movimiento es el precedente concreto a buscar en futuros `/refactor`.

**Estado:** cerrado

## INC-021

**Problema:** `DocumentPaymentCell.columnKey` era un `String` plano comparado contra `DocumentPaymentColumn.key` en vez de una FK real. Un typo producía silenciosamente una celda huérfana sin ningún reclamo a nivel de base de datos.

**Fecha:** 2026-08-19

**Causa:** El subsistema de matriz de pagos (rediseñado en la migración `20260817160041`) modeló el vínculo columna-celda con una clave de negocio de presentación en vez de una foreign key real.

**Impacto:** Ninguna garantía referencial entre celda y columna; un error de escritura en `columnKey` no fallaba en ningún punto, solo dejaba datos huérfanos silenciosos.

**Solución:** `document-normalization-redesign` (WU-6a) cambió `DocumentPaymentCell.columnKey: String` a `columnId` FK real hacia `DocumentPaymentColumn.id`, resuelto en dos pasadas (`persistPaymentPlan()`: primero crea columnas, luego filas+celdas resolviendo el id real desde un mapa key→id, porque un `create` anidado de Prisma no puede referenciar el id de un hermano que todavía no se asignó).

**Prevención:** Ver `docs/database-design.md` regla 14 (todo FK lleva índice explícito) y la lección general: una clave de negocio (`key`/`columnKey`) puede ser la clave de presentación estable, pero el vínculo estructural entre tablas es siempre una FK real, nunca un string comparado a mano.

**Estado:** cerrado

## INC-022

**Problema:** `@@unique([ownerUserId, type, number])` sobre `Document` no excluía filas soft-deleted — un documento borrado retenía su número para siempre, aunque el borrado lógico de un documento _numerado_ (ya emitido) es en sí mismo una violación de consecutividad DIAN.

**Fecha:** 2026-08-19

**Causa:** El esquema legacy permitía soft-delete sobre cualquier `Document`, sin distinguir borrador de documento emitido, y la unicidad no tenía ninguna cláusula que excluyera `deletedAt IS NOT NULL`.

**Impacto:** Un documento emitido podía, en teoría, ser soft-deleted y liberar su número para reuso — inaceptable para DIAN (consecutividad sin huecos ni reuso).

**Solución:** `database-normalization-redesign` re-investigó la causa raíz y encontró que era más profunda que el índice: **la solución no fue un índice parcial** (`WHERE deleted_at IS NULL`), sino tres `CHECK` (`document_number_matches_status`, `document_numbering_fields_coherent`, `document_soft_delete_drafts_only`) que hacen que soft-delete sea una operación exclusiva de borradores — un documento con `number` asignado no puede tener `deletedAt` seteado, punto. Voidear (quemar el número, `status = 'voided'`) es la única vía legal para "eliminar" un documento ya emitido. Ver la historia completa (D4) en `docs/database-redesign-process.md`.

**Prevención:** `docs/database-design.md` reglas 11-12 y 16. Cualquier constraint de unicidad sobre una columna nullable debe evaluarse contra el conjunto real de estados posibles antes de asumir que un índice parcial es la respuesta — a veces el bug real está un nivel más abajo, en qué operaciones se permiten, no en qué índice se declara.

**Estado:** cerrado

## INC-023

**Problema:** La regla de redondeo de dinero (half-up, una vez por línea) vivía únicamente en un comentario de código sobre `roundMoney = Math.round` en `compute-line-total.ts`, sin contrato explícito ni test dedicado. INC-016 ya había sido un bug real de drift de totales en esa misma área.

**Fecha:** 2026-08-19

**Causa:** El monto se guardaba como `Int` (asumiendo COP sin decimales) y la regla de redondeo nunca se hizo explícita como contrato — cada consumidor confiaba en la implementación implícita de `Math.round`.

**Impacto:** Sin contrato escrito ni tests dedicados, cualquier refactor de `compute-line-total.ts` podía cambiar sutilmente el redondeo sin que nada lo detectara — la clase exacta de bug que produjo INC-016.

**Solución:** `database-normalization-redesign` movió dinero a `Decimal @db.Decimal(18,4)` end-to-end y escribió el contrato de redondeo como siete cláusulas numeradas, con nombre de test explícito por cláusula, en `docs/database-design.md` regla 3 — half-up, escala = `currency.minor_unit` (nunca hardcodeada), una vez por línea, nunca re-redondeado, la misma función para total de borrador y de emisión. Implementación única en `src/shared/money/money-rounding.ts`, con test de regresión reproduciendo la forma exacta de INC-016.

**Prevención:** Todo contrato de negocio que hoy vive solo en un comentario de código es candidato a documentarse en `docs/database-design.md` (si es de datos) o `AGENTS.md` (si es de proceso) con tests que lo prueben por nombre, no solo por cobertura incidental.

**Estado:** cerrado

## INC-024

**Problema:** `audit_document_child_fn()` (trigger de auditoría para `document_item`/`quote`/`invoice`/`collection_account`) llamaba `RETURN audit_row_fn()` — invocando una función de tipo trigger como si fuera una función plana, algo que PostgreSQL rechaza en tiempo de ejecución.

**Fecha:** 2026-08-19

**Causa:** El diseño de la migración de auditoría (WU-2) especificaba que la variante "hijo de documento" debía delegar en la función genérica para no duplicar la forma de la fila de `audit_log` — pero la primera implementación lo hizo con una llamada directa a una función trigger, que solo puede invocarse como trigger, no como función normal.

**Impacto:** Cualquier escritura sobre `document_item`, `quote`, `invoice` o `collection_account` (fuera de estado borrador) fallaba en tiempo de ejecución al intentar auditar la fila — un bug real de producción, no solo de diseño, detectado únicamente al correr los tests de integración reales contra Postgres (Strict TDD).

**Solución:** Se extrajo el `INSERT` real a un nuevo helper plano `audit_write_fn(...)`, invocado vía `PERFORM` desde ambas funciones trigger (`audit_row_fn()` y `audit_document_child_fn()`) — un solo lugar conoce la forma de la fila de auditoría, ninguna llama a la otra como si fuera una función normal. Migración local-only, reaplicada con `pnpm db:reset`; los 14 tests de integración de WU-2 se reverificaron verdes tras el fix.

**Prevención:** Una función `plpgsql` declarada `RETURNS trigger` **no** puede invocarse como función plana desde otra función/trigger — solo Postgres puede invocarla en contexto de trigger. Para reutilizar su lógica desde otro trigger, extraer un helper plano y llamarlo con `PERFORM` (o `SELECT INTO`) desde ambos triggers, nunca `RETURN otra_funcion_trigger()`. Este es exactamente el tipo de defecto que solo aparece corriendo contra Postgres real — refuerza por qué WU-2 exige tests de integración reales, no mocks, para todo el SQL crudo.

**Estado:** cerrado

## INC-025

**Problema:** `QuoteTemplate` (PDF) no reenviaba el emisor resuelto por documento — seguía leyendo el placeholder síncrono `defaultIssuer`/`resolveIssuer` en vez del resultado de `resolveIssuerForDocument(documentId)`, aun después de que ese resolver ya existía desde WU-3.

**Fecha:** 2026-08-19

**Causa:** El rewire de `render.tsx` hacia `resolveIssuerForDocument()` (WU-7) no propagó el emisor resuelto hasta el template específico de cotización — `QuoteTemplate` seguía tomando el emisor de un valor por defecto en vez del prop resuelto por `resolveTemplateIssuer()`.

**Impacto:** Un PDF de cotización podía mostrar los datos del emisor por defecto en vez del emisor real del documento, en instalaciones con 2+ emisores — exactamente el escenario que motivó P6 (emisor hardcodeado) en primer lugar, reintroducido a mitad de camino de arreglarlo.

**Solución:** Se corrigió `QuoteTemplate` para recibir y usar el emisor resuelto por `resolveTemplateIssuer()` en `render.tsx`, en vez del placeholder `defaultIssuer`/`resolveIssuer`. `render.integration.test.ts` cubre la resolución por documento contra Postgres real.

**Prevención:** Al introducir un nuevo mecanismo de resolución (issuer por documento, en este caso) que reemplaza un placeholder global, verificar **cada** consumidor del placeholder viejo, no solo el punto de entrada (`render.tsx`) — un grep de todos los usos del símbolo reemplazado es el chequeo mínimo antes de dar el rewire por completo.

**Estado:** cerrado

## INC-026

**Problema:** `create-client.integration.test.ts` fallaba intermitentemente con `ClientIssuerRequiredError` bajo `pnpm test` (suite completa), pero siempre pasaba en aislamiento.

**Fecha:** 2026-08-19

**Causa:** Vitest corre los archivos de test de integración en procesos worker paralelos contra la **misma** instancia real de Postgres, sin aislamiento por transacción entre archivos. `resolveClientIssuerId()` auto-selecciona el único emisor cuando `issuers.length === 1` y exige un `issuerId` explícito cuando `issuers.length >= 2`. `create-issuer.integration.test.ts` crea y borra sus propios `Issuer` en `beforeEach`/`afterEach` (limpieza correcta, sin filas huérfanas) — pero si ese ciclo de creación/borrado se solapa en el tiempo con la ejecución de `create-client.integration.test.ts`, este último puede observar transitoriamente 2 emisores en vez de 1, aunque desde su propio punto de vista solo creó uno.

**Impacto:** Test flaky en la suite completa (1 fallo observado en una corrida, verde en la repetición inmediata) — no era una regresión de ningún cambio de esta entrega, sino una brecha de aislamiento de tests preexistente, expuesta por la ejecución paralela de archivos de integración.

**Solución:** El test que dependía del auto-default (`"auto-defaults the sole issuer when exactly one exists"`) pasa ahora un `issuerId` explícito en vez de omitirlo — `resolveClientIssuerId()` en su rama de un solo emisor devuelve `issuers[0].id` sin importar qué id se le pase, así que el mismo camino de auto-default se sigue ejercitando, pero el test deja de depender de que el conteo ambiente de emisores sea exactamente 1. Se agregó además un test de regresión que crea deliberadamente un segundo emisor "ajeno" (simulando el archivo hermano) y confirma que la creación del cliente sigue resolviendo el emisor correcto — reproducido en RED contra el enfoque viejo (sin `issuerId` explícito, con 2 emisores presentes) antes de aplicar el fix.

**Prevención:** Un test de integración contra Postgres real cuya aserción depende del **conteo ambiente** de una entidad global (no solo de las filas que el propio test creó) es candidato a flake bajo ejecución paralela de archivos — preferir pasar valores explícitos que no dependan de cuántas filas de ese tipo existen en la base en un instante dado. El comportamiento de auto-default en sí (`issuerId` omitido, 1 solo emisor) ya está cubierto sin dependencia de base de datos por `client-service-issuer-selection.test.ts` (mock de `IssuerRepository`).

**Estado:** cerrado

## INC-027

**Problema:** `POST /api/issuers` (y por construcción cualquier escritura auditada) lanzaba `MissingActorError` incluso con una sesión/actor válido — reproducido en vivo vía `playwright-cli` contra un `pnpm dev` recién reiniciado, nunca reproducido bajo Vitest.

**Fecha:** 2026-08-19

**Causa:** `withActor()` abre `prisma.$transaction(async (tx) => {...})`; la extensión Prisma `requireActorExtension()` se aplicaba al cliente base y por eso se propagaba automáticamente al `tx` derivado por `$transaction()`, re-chequeando `currentActor()` (AsyncLocalStorage de Node) en cada escritura dentro de la transacción. Diagnóstico en vivo confirmó que `currentActor()` era correcto justo después del `SET LOCAL` inicial, pero se perdía apenas la transacción ejecutaba su **segunda** query (una lectura `findFirst` antes del `create`) — específicamente bajo Next.js 16 con Turbopack en modo dev; nunca bajo Vitest, que ejercita exactamente el mismo código con transacciones multi-query y siempre pasó.

**Impacto:** Ninguna escritura auditada (`Issuer`, `Client`, `Document`, `Payment`, etc.) que involucrara más de una query dentro de su transacción funcionaba en el servidor de desarrollo real — es decir, prácticamente ninguna operación de creación real de la app, aunque toda la suite de tests pasaba en verde.

**Solución:** arquitectónica, no parche. `src/lib/prisma/prisma.ts` ahora exporta dos clientes: `rawPrisma` (sin extender) y `prisma` (con el guard, para uso ambiental). `withActor()` abre su transacción sobre `rawPrisma`, así que ningún write dentro de una transacción de `withActor()` vuelve a chequear el ALS de Node — la fuente de verdad real e independiente de ALS es el `SET LOCAL app.user_id` de Postgres (estado de sesión de transacción real), que los triggers de auditoría ya leen correctamente. El guard de Node sigue cumpliendo su función real (atrapar un `prisma.model.create()` que se salte `withActor()` por completo) porque el singleton `prisma` exportado sigue siendo el cliente con guard.

**Verificado:** `pnpm vitest run src/lib/prisma` (14/14, incluye el test que confirma que un write directo sigue lanzando `MissingActorError`), `pnpm exec tsc --noEmit` (0 errores), `pnpm test` (918/918), y reproducción en vivo: creación de emisor exitosa de punta a punta tras el fix, confirmado visualmente en `/settings/issuers`.

**Prevención:** El HMR de Next.js con Turbopack cachea el singleton de Prisma extendido en `globalThis` entre Fast Refresh — editar código de wiring de Prisma y confiar en HMR para verlo reflejado **no funciona**; solo un reinicio completo del proceso hace observable un cambio en `src/lib/prisma/**`. Cualquier debugging futuro de esta capa debe reiniciar el servidor entero, nunca confiar en HMR.

**Estado:** cerrado

## INC-028

**Problema:** un segundo usuario registrado en la app no veía un cliente creado por el primero — `/clients` mostraba "Aún no tienes clientes" para el usuario 2. Reproducido en vivo con dos sesiones de navegador aisladas (`playwright-cli -s=user2`) contra el mismo servidor.

**Fecha:** 2026-08-19

**Causa:** `src/modules/clients/repositories/client/client-repository.ts`, `document-read-repository.ts`, `payment-repository.ts` y `supplier-repository.ts` — los cuatro módulos de negocio — usaban el mismo helper compartido `ownedAliveWhere(ownerUserId)` (`src/shared/crud/owner-scope.ts`) para **toda** lectura (`findAliveById`, listados, conteos), filtrando `WHERE ownerUserId = <usuario que pide> AND deletedAt IS NULL`. Es el patrón de aislamiento por usuario previo al rediseño (de cuando `ownerUserId` era la pseudo-tenencia), heredado sin cambios por WU-5 (clients), WU-6 (documents) y WU-8 (payments, suppliers) — ninguno actualizó el helper compartido para reflejar la decisión de ronda 1 ya bloqueada: "Nexo no es multi-tenant... por defecto todos ven todos los clientes".

**Impacto:** ningún miembro del equipo veía el trabajo de los demás — clientes, cotizaciones, pagos y proveedores creados por un usuario eran invisibles para el resto, contradiciendo el requisito explícito del producto ("un sistema único que manejo con mi equipo").

**Solución:** se agregó `aliveWhere()` a `src/shared/crud/owner-scope.ts` (`{ deletedAt: null }`, sin `ownerUserId`) y se reemplazó `ownedAliveWhere(...)` por `aliveWhere()` en los cuatro repositorios. `ownerScopeWhere(ownerUserId)` se conserva para el único lugar que sí lo necesita: la escritura de `create`, que sigue registrando a quién se asigna la fila. Los cuatro `findAliveById(ownerUserId, id)` conservan su firma (parámetro renombrado a `_ownerUserId`) para no propagar un cambio de contrato hacia `DocumentService.findAliveById`, usado como dependencia inyectada cruzada entre módulos.

**Verificado:** test nuevo `src/shared/crud/owner-scope.test.ts` (RED→GREEN), `pnpm exec tsc --noEmit` (0 errores), `pnpm vitest run` sobre los 5 módulos afectados (399/399), `pnpm test` completo (920/920), test de integración nuevo `client-shared-visibility.integration.test.ts` (dos usuarios reales, uno lee lo que el otro creó), y reproducción en vivo con dos sesiones de navegador tras reiniciar el servidor: "Usuario Dos" ahora ve "Cliente Demo SAS" creado por "Usuario Uno".

**Prevención:** un helper compartido entre módulos es a la vez ventaja y riesgo — hizo el defecto perfectamente consistente (fácil de arreglar en un solo lugar) pero también invisible, porque cada work unit revisó solo su propio módulo y reusó un patrón existente sin volver a cuestionar si ese patrón seguía siendo válido tras un cambio reciente del modelo de tenencia. Ningún test unitario/integración existente lo detectaba porque ninguno ejercitaba "dos usuarios reales, mismos datos" de punta a punta — solo una prueba manual multi-usuario lo sacó a la luz. Agregar al menos un test de este tipo por módulo con acceso compartido es la prevención concreta.

**Estado:** cerrado

## INC-029

**Problema:** el campo "Ítem 1" (renglón "composer" para agregar un nuevo ítem dentro de una card de funcionalidades del formulario de cotización) era imposible de tipear — inalcanzable por Tab, rechazado por clicks normales. Como el schema exige al menos una card de funcionalidades con al menos un ítem, esto bloqueaba **por completo** la creación de cotizaciones desde la UI.

**Fecha:** 2026-08-19

**Causa:** `src/shared/forms/sortable-item-list/sortable-item-list.tsx` pasaba `disabled={{draggable: true, droppable: true}}` al `KanbanItem` (vendorizado, `src/components/reui/kanban.tsx`) del renglón composer, con la intención de deshabilitar **solo** el drag-and-drop de un ítem que todavía no es "real". `KanbanItem` internamente hace `disabled: Boolean(disabled)` para el valor de su `ItemContext.Provider` — colapsando el objeto parcial (verdadero por ser un objeto no vacío) a `true`, y dnd-kit propaga ese `true` como `aria-disabled="true"` en el `<div>` wrapper. Un contenedor `aria-disabled="true"` marca a sus descendientes (el `<textarea>` real, que en sí mismo nunca tuvo `disabled`) como no interactivos para accesibilidad — y tanto Playwright como el foco por teclado (`Tab`) respetan esa marca, saltando directo al div wrapper (`role="button"`) en vez de entrar al textarea.

**Impacto:** bloqueo total de la funcionalidad principal de la app — crear una cotización — para cualquier usuario real usando teclado o mouse con click normal (confirmado que un click forzado, bypassando el chequeo de accesibilidad, sí permitía tipear — la interacción JS del textarea nunca estuvo rota, solo su alcanzabilidad).

**Solución:** se agregó `aria-disabled={composer ? 'false' : undefined}` como prop explícita en `<KanbanItem>` para el renglón composer, en `sortable-item-list.tsx` (código propio, no se tocó el vendorizado `kanban.tsx` per regla de dependencias vendorizadas). `disabled.draggable`/`disabled.droppable` se mantienen para que dnd-kit siga excluyendo el renglón del drag-and-drop real; solo se restaura la interactividad general.

**Verificado:** test nuevo `sortable-item-list.test.tsx` (RTL, confirma `aria-disabled="false"` en el ancestro del textbox del composer), `pnpm test` completo (926/926), y reproducción en vivo: cotización completa creada de punta a punta (`POST /api/quotes 201`) usando el flujo normal de la UI tras el fix.

**Prevención:** una API de "deshabilitar parcialmente" (`{draggable, droppable}`) que internamente se colapsa a un booleano en un punto del árbol de componentes es una trampa fácil de pisar — al usar un primitivo vendorizado con una superficie de API parcial/objeto, verificar explícitamente qué le pasa al contenedor cuando se le da un objeto no vacío, no asumir que el partial-disable se queda parcial en toda la cadena de props derivadas.

**Estado:** cerrado

## INC-030

**Problema:** el monto de un pago se mostraba como texto crudo del wire de Postgres (`"1500000.0000 COP"`) en vez de formateado (`"$ 1.500.000"`) en `/payments`.

**Fecha:** 2026-08-19

**Causa:** `src/modules/payments/components/payments/payments-columns.tsx` y `payment-card-item.tsx` interpolaban `payment.amount`/`payment.allocatedAmount` (strings wire de `Decimal(18,4)`) directo en el JSX, sin pasar por ningún formateador. Al corregirlo con el helper de dinero existente se encontró un defecto más profundo y sistémico: `src/shared/money/format-money.ts` — el módulo que todo el rediseño estableció como "el único dueño del borde Decimal" — **nunca fue actualizado** para el nuevo modelo. Su docstring todavía dice literalmente "amounts are always integer minor units"; `formatMoney(amountMinor, currency)` sigue esperando enteros en unidad menor (centavos para USD, pesos para COP) y divide por `scale` (COP=1, USD=100) para mostrar. El patrón usado en el resto de la app — `formatMoney(moneyFromWire(wire).toNumber(), currency)` — pasa un número en unidad **mayor** (el valor real, ya que `numeric(18,4)` guarda pesos/dólares reales, no centavos) a una función que espera unidad **menor**. Para COP (`scale=1`) el error es un no-op invisible; para USD (`scale=100`) dividiría el monto por 100 de más. Ya existía `moneyToDisplayNumber()` en `money-serialization.ts`, documentado como "the ONLY sanctioned Decimal -> number conversion" — pero **no lo usaba ningún archivo de la app**, confirmado por grep.

**Impacto:** confirmado y corregido en pagos (donde ni siquiera se llamaba a `formatMoney`); el patrón roto de `formatMoney(moneyFromWire(x).toNumber(), currency)` sigue presente sin verificar en otros **17 archivos** (`grep -rln "formatMoney" src/` menos los 2 corregidos) — quotes, clients, pdf — todos correctos hoy solo porque la única moneda usada en pruebas es COP (`scale=1`). Cualquier documento/pago en USD mostraría montos ~100 veces más chicos de lo real.

**Solución (parcial, alcance acotado deliberadamente):** se agregó `formatMoneyFromWire(wire, currencyCode)` a `format-money.ts` — el formateador correcto, que usa `moneyToDisplayNumber()` (redondeo sancionado) + `fractionDigits` de la política de la moneda, sin ninguna conversión de escala. Se migraron los 2 archivos de pagos a usarlo. **Los 17 archivos restantes NO se tocaron en esta sesión** — mismo defecto, mismo fix mecánico (`formatMoney(x.toNumber(), currency)` → `formatMoneyFromWire(wire, currency)`), pero es un cambio de mayor superficie que merece su propia pasada dedicada con revisión por archivo, no un rewrite apurado de 17 archivos sin cobertura de test previa por caso.

**Verificado:** test nuevo `formatMoneyFromWire (INC-029)` en `format-money.test.ts` — reproduce exactamente el caso USD roto (`"19.9900"` → `"$0.20"` con el patrón viejo, `"$19.99"` correcto con el nuevo) — `pnpm exec tsc --noEmit` (0 errores), `pnpm test` (926/926), y confirmación en vivo: `/payments` muestra `$ 1.500.000` y `$ 800.000` correctamente formateados.

**Prevención:** cuando un rediseño establece "un solo módulo dueño de X" (aquí, el borde Decimal↔display), verificar con un grep de los símbolos NUEVOS sancionados (`moneyToDisplayNumber`, en este caso) que efectivamente tengan consumidores — un helper "correcto" con cero call sites es una señal casi segura de que el rediseño documentó la intención pero no completó la migración. Pendiente: migrar los 17 archivos restantes a `formatMoneyFromWire()` y, una vez migrados todos, evaluar si `formatMoney()` (el contrato viejo de minor-units) debe eliminarse por completo para que no quede una segunda forma de hacer lo mismo, mal.

**Estado:** abierto (fix aplicado y verificado en el alcance tocado; 17 archivos con el mismo patrón quedan pendientes de una pasada dedicada)
