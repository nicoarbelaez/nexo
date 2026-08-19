# NEXO Design System

> **Fuente de verdad visual:** tokens en [`src/app/globals.css`](src/app/globals.css).  
> **Obligatorio para agentes:** leer este archivo **antes** de cualquier cambio de UI. Ver `AGENTS.md`.

---

## Brand identity

NEXO es una herramienta de contabilidad / facturación para freelancers: clara, eficiente y orientada a salud financiera. Estilo limpio, moderno y de alto contraste (lienzo inset tipo ReUI/Roster). Acciones principales en lima; métricas de crecimiento / ingresos en esmeralda (tertiary); alertas y gastos en destructive. Superficies quiet (`--accent`, `--muted`, canvas `--sidebar`) son neutras — **no** lima.

---

## Cómo usar el diseño (sin hardcodear colores)

### Regla de oro

1. **Nunca** pegues hex/rgb en componentes (`#446900`, `rgb(...)`, etc.).
2. **Siempre** consume tokens semánticos de Tailwind mapeados desde `globals.css`.
3. Si falta un token, **añádelo en `globals.css`** (`:root` / `.dark` + `@theme inline`) y luego úsalo. No lo inventes en el JSX.
4. **Light ↔ dark = solo color.** `--radius`, `--spacing`, `--control-height`, sombras de forma, tipografía y tracking viven **solo en `:root`**. En `.dark` no redefinir geometría — si lo haces, botones/inputs cambian de forma al toggle (gate: `theme-geometry.test.ts`).

### Mapa token → clase Tailwind

| Intención                                      | Variable CSS                             | Clase Tailwind                                 |
| ---------------------------------------------- | ---------------------------------------- | ---------------------------------------------- |
| Fondo de página                                | `--background`                           | `bg-background`                                |
| Texto principal                                | `--foreground`                           | `text-foreground`                              |
| Superficie card                                | `--card` / `--card-foreground`           | `bg-card` `text-card-foreground`               |
| CTA principal                                  | `--primary` / `--primary-foreground`     | `bg-primary` `text-primary-foreground`         |
| Secundario / quiet                             | `--secondary` / `--secondary-foreground` | `bg-secondary` `text-secondary-foreground`     |
| Crecimiento / éxito                            | `--tertiary` / `--tertiary-foreground`   | `bg-tertiary` `text-tertiary-foreground`       |
| Muted / helper                                 | `--muted` / `--muted-foreground`         | `bg-muted` `text-muted-foreground`             |
| Acento quiet (hover / highlight de superficie) | `--accent` / `--accent-foreground`       | `bg-accent` `text-accent-foreground`           |
| Error / gasto                                  | `--destructive`                          | `bg-destructive` `text-destructive-foreground` |
| Bordes / inputs                                | `--border` `--input` `--ring`            | `border-border` `border-input` `ring-ring`     |
| Charts                                         | `--chart-1` … `--chart-5`                | `bg-chart-1` … `text-chart-5`                  |
| Sidebar                                        | `--sidebar*`                             | `bg-sidebar` `text-sidebar-foreground` …       |

### Roles Material-like (referencia semántica)

Usa estos **nombres de rol** al razonar diseño; implementa siempre vía tokens de `globals.css` / Tailwind (no hex):

| Rol                  | Uso                    | Token / clase                                |
| -------------------- | ---------------------- | -------------------------------------------- |
| surface / background | Lienzo de página       | `bg-background`                              |
| on-surface           | Texto sobre fondo      | `text-foreground`                            |
| on-surface-variant   | Texto secundario       | `text-muted-foreground`                      |
| primary / on-primary | Acción principal       | `bg-primary` `text-primary-foreground`       |
| primary-container    | Chip / highlight suave | `bg-primary/15` o contenedor dedicado en CSS |
| secondary            | Controles quiet        | `bg-secondary`                               |
| tertiary             | Ingresos / crecimiento | `bg-tertiary`                                |
| error                | Gastos / errores       | `bg-destructive`                             |
| outline              | Bordes                 | `border-border`                              |

Si necesitas un rol Material que aún no exista como utility (`surface-container-low`, etc.), **defínelo en `globals.css`** como `--surface-container-low` + `--color-surface-container-low` en `@theme inline`, luego `bg-surface-container-low`.

---

## Tipografía

Fuente de verdad: variables `--font-sans` / `--font-mono` en `globals.css` + carga en `src/app/layout.tsx`.

| Rol         | Familia (vía tokens)              | Uso                             | Clases sugeridas                                         |
| ----------- | --------------------------------- | ------------------------------- | -------------------------------------------------------- |
| headline-lg | `--font-sans` (Plus Jakarta Sans) | Títulos de página               | `font-sans text-3xl font-bold tracking-tight leading-10` |
| headline-md | `--font-sans`                     | Subtítulos de sección           | `font-sans text-2xl font-semibold leading-8`             |
| body-lg     | `--font-sans`                     | Lead / intro                    | `font-sans text-lg font-normal leading-7`                |
| body-md     | `--font-sans`                     | Cuerpo (≥16px en móvil)         | `font-sans text-base font-normal leading-6`              |
| label-sm    | `--font-sans`                     | Labels / badges                 | `font-sans text-xs font-semibold leading-4`              |
| data-mono   | `--font-mono` (JetBrains Mono)    | Importes, IDs, tablas numéricas | `font-mono text-sm font-medium tabular-nums`             |

**Prohibido:** hardcodear `"Poppins"`, `"Inter"`, etc. en componentes. Cambia tipografía solo en `layout.tsx` + `globals.css`.

---

## Radius & spacing

| Token        | CSS / Tailwind                             |
| ------------ | ------------------------------------------ |
| sm           | `rounded-sm` ← `calc(var(--radius) - 4px)` |
| default / md | `rounded-md`                               |
| lg           | `rounded-lg` ← `var(--radius)`             |
| xl           | `rounded-xl`                               |
| full         | `rounded-full`                             |

**Knob único de escala:** `--spacing` en [`globals.css`](src/app/globals.css) (`:root` + `@theme inline`, valor `0.25rem`). Cámbialo **una vez** → `gap-*` / `p-*` / `h-*` / `size-*` y tokens derivados (`--control-height`, `--touch-target`, `--checkbox-size`, `--meter-bar-height`, `--form-feedback-gap`) escalan juntos. Altura de input: cambia `--control-height` (no `h-8`/`h-11` sueltos).

**Tema:** `--radius` es `.625rem` en ambos modos (Roster). `rounded-xl` del inset = `calc(var(--radius) * 1.4)`. No redefinir `--radius` en `.dark`.

| Token                 | Uso                                                                        | Clase / var                                         |
| --------------------- | -------------------------------------------------------------------------- | --------------------------------------------------- |
| `--spacing`           | unidad base Tailwind                                                       | `gap-4`, `p-2`, …                                   |
| `--control-height`    | altura visual de Input / Select / Combobox / Button default (36px = `* 9`) | en el primitive, no en `className` de cada pantalla |
| `--touch-target`      | hit area ≥44px (checkbox, close)                                           | `size-touch`                                        |
| `--checkbox-size`     | caja visual checkbox                                                       | `size-(--checkbox-size)`                            |
| `--meter-bar-height`  | barras strength meter                                                      | `h-(--meter-bar-height)`                            |
| `--form-feedback-gap` | stack meter / hints                                                        | `gap-(--form-feedback-gap)`                         |
| margin-mobile         | padding página móvil                                                       | `px-4`                                              |
| margin-desktop        | padding ≥`sm`                                                              | `sm:px-8`                                           |
| gutter                | gap entre columnas                                                         | `gap-4`                                             |
| stack-sm / md / lg    | stacks verticales                                                          | `space-y-2` / `space-y-4` / `space-y-8`             |

---

## Componentes (patrones)

### Buttons

- Radio suave (`rounded-md` / token radius).
- Primario: `bg-primary text-primary-foreground` (shadcn `Button` default).
- Crecimiento / éxito financiero: `bg-tertiary text-tertiary-foreground`.
- Secundario: `variant="outline"` / `secondary`.
- Altura default: `--control-height` en `Button` (`size="default"`). Compactos: `sm` / `icon-sm`. No parchear `h-*` en cada pantalla.
- Loading: deshabilitar + feedback visible.

### Cards

- `bg-card text-card-foreground border border-border` o sombra token (`shadow-sm`).
- Agrupar datos financieros; una idea por card.

### Tables

- Números siempre `font-mono tabular-nums`.
- Alto contraste; headers `text-muted-foreground` / `label-sm`.
- No usar color solo para significado (añadir icono/texto).
- **Errores en inputs de tabla:** no apilar `FieldError` bajo la celda (estira la fila y desborda columnas estrechas). Usar `TableInputErrorTooltip` (`src/shared/table/table-input-error-tooltip.tsx`): icono de alerta a la derecha del control; el copy vive en un popover (`bg-card`, borde `border-border`, acento `border-l-4 border-l-destructive`, texto `text-destructive`) que se superpone a las filas siguientes. En móvil **no hay hover** (y Base UI apaga Tooltip en touch): tap al icono o enfocar el input inválido abre el mensaje; en desktop también hover. Solo para celdas/headers de tabla — formularios de página y sheets siguen con `FormField` + `FieldError`.

### Inputs

- Labels visibles (no solo placeholder).
- Focus con `ring-ring` / primary.
- Altura táctil ≥ 44px (`h-11`).
- Errores junto al campo (`text-destructive`, `role="alert"`).

### Iconografía

- Solo Lucide (SVG), nunca emoji como icono estructural.
- Primary / nav: `text-primary`.
- Ingresos / éxito: `text-tertiary` o `text-chart-2`.
- Gastos / alertas: `text-destructive`.

### App shell / navegación

Geometría alineada a [ReUI App Shell 9](https://reui.io/blocks/application/app-shell/app-shell-9): layout y densidad, **no** el demo (búsqueda ⌘K, notificaciones, miembros, créditos AI, zinc).

| Token / pieza          | Valor                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Variante               | `inset`, `collapsible="icon"`                                                                                                                                                                                                                                                                                                                                                                                |
| `--sidebar-width`      | `260px`                                                                                                                                                                                                                                                                                                                                                                                                      |
| `--sidebar-width-icon` | `3rem`                                                                                                                                                                                                                                                                                                                                                                                                       |
| `--header-height`      | `50px` (AppHeader móvil + barra inset desktop)                                                                                                                                                                                                                                                                                                                                                               |
| Desktop                | `SidebarTrigger` en `SidebarHeader` (junto a la marca); icono rota al colapsar                                                                                                                                                                                                                                                                                                                               |
| Móvil                  | `AppHeader` fijo `z-[60]` (burger↔X + marca Nx); crumbs **estáticos** del nav (sin nombre de registro); si no caben, se ocultan los posteriores y queda la sección; sheet `flush` **bajo** el header                                                                                                                                                                                                         |
| Scroll                 | Shell `h-dvh overflow-hidden`. **Chrome fijo** (móvil: `AppHeader`; desktop: `AppInsetHeader` fuera del scroller). Solo `data-slot="app-inset-scroll"` hace scroll: wrapper `min-h-0 flex-1 overflow-hidden` + shadcn `ScrollArea` `h-full` (mismo patrón que `SheetBody` + form sheets). El header desktop usa `bg-background` + `border-border` (mismos tokens que móvil); no duplicar burger/logo/avatar. |
| Canvas de página       | **Global** en `AppShell`: `PageContent variant="full"` (`max-w-[96rem]`, `px-4 pt-4 pb-4`, `flex flex-1 flex-col gap-4`). No envolver cada `page.tsx` con márgenes/`max-w` propios. Variante `centered` (`max-w-3xl`, `padded={false}`) solo para anidar formularios / detalle estrecho. Fuente: `src/shared/page/`.                                                                                         |
| Colores                | Canvas `--sidebar`. Hover: sin relleno, texto `foreground`, icono 100%. Activo: chip `bg-background` + `border-border/60` + `shadow-xs shadow-black/5`; icono `--primary` (lima). Misma receta light/dark.                                                                                                                                                                                                   |
| Inset canvas           | Wrapper `bg-sidebar` + `[--sidebar-border:transparent]`. `SidebarInset`: `bg-background` + `m-2` + `rounded-xl` (`--radius * 1.4`) + `shadow-sm` + `border` (no ring). `--sidebar` ≠ `--background`.                                                                                                                                                                                                         |

**IA** (registro: [`src/shared/navigation/app-nav.ts`](src/shared/navigation/app-nav.ts)):

- **Trabajo:** Inicio, Clientes, Cotizaciones (entidades del día a día).
- **Herramientas:** Vista previa (utilidades). No mezclar.
- Cuenta / tema / salir: footer del sidebar, nunca el menú principal.
- Títulos de lista estáticos (`Clientes`, `Cotizaciones`) viven en Server Components (`EntityListHeading`); no los hidratar con `'use client'`. El header de crumbs sigue en cliente porque cambia con la navegación SPA y el nombre del registro.

Items: `gap-0.25`, reposo texto `/80` e iconos `opacity-60`. Móvil: hit ≥44px (`min-h-11`). Popovers: `shadow-md` + `ring-1 ring-foreground/10` en el **positioner** (el scroller con `overflow` no lleva sombra). Ítems `hover`/`data-highlighted` = `bg-accent`. Copy de producto (INC-009).

**Breadcrumbs** (una sola fuente: `app-nav` + `resolveNavBreadcrumbs`):

- Sidebar item/sub-item → trail estático (desktop y móvil).
- Primer segmento extra = registro: título vía `useEntityBreadcrumb(href, title)` (solo desktop).
- Segmentos conocidos (`edit` → Edición, `new` → Nueva) en `breadcrumb-actions.ts`.
- `recordLabel` opcional (Clientes → Cliente en rutas de detalle).
- Añadir un ítem al sidebar basta para listas; el detalle solo registra el nombre.

**Rutas (`src/app` vs `modules/`)** — INC-011:

- `page.tsx` = slot de Next (puede ser 10 líneas: `await params` + feature).
- La UI vive en `modules/…` **si es la pantalla** (detalle, lista, formulario).
- **No** crear `*-view.tsx` que solo hace `<OtraFeature id={id} />`.
- Título estático → RSC en la página. Query/menú/form → `'use client'` en la feature.

---

## UX obligatorio (ui-ux-pro-max)

Al implementar UI, cumplir como mínimo:

1. **Accesibilidad:** contraste AA, focus visible, labels, jerarquía de headings.
2. **Touch:** ≥44×44px, gap ≥8px, no depender de hover.
3. **Mobile-first:** base móvil → `sm:` / `md:` / `lg:`.
4. **Feedback:** loading en botones async; errores recuperables cerca del campo.
5. **Motion:** 150–300ms; `transform`/`opacity`; respetar `prefers-reduced-motion`.
6. **Una CTA primaria** por pantalla; secundarias subordinadas visualmente.
7. **Dark mode:** probar ambos temas; en `.dark` **solo** colores. Radio, alturas y sombras de forma no cambian.

Anti-patrones: hex en JSX, emoji-iconos, tipografía &lt;16px en body móvil, hover-only, cards decorativas sin función, mezclar familias de iconos.

---

## Entity surfaces (List / Detail / Form)

Contrato **obligatorio** para cualquier entidad de dominio (clientes, cotizaciones, etc.). Reutilizar estos patrones; no inventar layouts ad‑hoc.

### Page canvas (global)

1. El margen y el ancho viven en **`AppShell` → `PageContent variant="full"`** — no en cada página.
2. Listas / detalle ancho usan el canvas full tal cual (solo título + feature).
3. Formularios y detalle estrecho anidan `PageContent variant="centered" padded={false}` (sin repetir `px-4`).
4. **Prohibido** inventar `mx-auto max-w-* px-* py-*` por feature.
5. **Columnas de tabla (global):** `distributeColumnWidths` reparte el ancho del card en proporción al `size` preferido, con min ≥96px y max ≤420px. Si la suma preferida supera el card → scroll horizontal (`DataGridScrollArea` / `ui/scroll-area`). No usar `meta.autoSize` por columna.

### List

1. **Header de página:** título RSC (`EntityListHeading`). Sin búsqueda ni CTA en ese header.
2. **Card de listado (doble):** toolbar outer = tabs de estado + ReUI `Filters` (búsqueda siempre visible) + Limpiar + Columnas + **una** CTA primaria (`+ Nueva …`). Inner card = DataGrid. Móvil: cards apiladas (`Item`), no scroll horizontal.
3. **Filtros:** tabs (estado, `?tab=`) + chip de búsqueda (`?search=`). Touch ≥44px. `placeholderData: keepPreviousData` + alto fijo del scroll. Header de tabla con fondo de fila (`bg-muted/90`).
4. **Item (móvil):** `ItemMedia` + `ItemTitle` + `ItemDescription` + `ItemActions`. Toda la card navega al detalle.
5. **Vacío:** Empty solo en estado cero (sin registros y sin filtros). “Sin coincidencias” va dentro de la grilla.
6. **Carga:** skeleton **dentro** de la grilla (`isLoading` primer fetch, nunca `isFetching`).

### Detail

1. **Chrome:** back predecible a la lista + título.
2. **Layout:** móvil = stack; desde `md:` = `grid-cols-2` / gap token.
   - **Columna A (identidad):** cover suave con tokens (`bg-muted` / `bg-primary/10`), avatar/logo, nombre, IDs (`font-mono`), contacto, notas, dirección.
   - **Columna B (asociadas):** `ItemGroup` de entidades hijas **o** Empty si aún no hay dominio hijo.
3. **Acciones:** Editar (abre Form Sheet); destructivas (archivar / soft-delete) separadas + confirmación (`AlertDialog`).
4. Una CTA primaria visible; el resto `outline` / `ghost`.

### Form (crear / editar)

1. **Contenedor:** shadcn `Sheet` flotante en **todos** los breakpoints (`inset-y-4`, `h-[calc(100svh-2rem)]`, `w-[min(32rem,calc(100vw-2rem))]`, `rounded-xl`). No full-bleed. Deep-link opcional (`?new=1` / `?edit=1`).
   - El sidebar móvil usa `variant="flush"` bajo el `AppHeader` fijo (no tapa el navbar). No reutilizar esa geometría en sheets de entidad.
   - **Stacking (INC-006):** Sheets de formulario/modal `z-[70]` (por encima del `AppHeader` `z-60`). El drawer de navegación queda en `z-50` + offset `--header-height`. No mezclar esas capas.
2. **Layout de campos:** **una sola columna** (Baymard). Máximo 2–3 inputs en la misma fila solo si son un solo concepto (p. ej. ciudad + región).
3. **Contrato de campo (obligatorio — INC-005 — no reinventar):**

| Hacer                                                                                 | No hacer                                                          |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `FormField` (`src/shared/forms/field/form-field.tsx`)                                 | Duplicar `Field` + label + error por feature                      |
| `required` en `Label` (`FormField` / `FieldLabel` / headers de tabla) → marcador rojo | Escribir “(opcional)” / “(obligatorio)” o pintar `*` a mano       |
| `FieldError` + `toFieldErrors` / `fieldHasError`                                      | Popup nativo del browser, `Alert`, “Valor inválido”, `<p>` suelto |
| Mensajes en español en el schema Zod                                                  | Inventar copy de error en el JSX                                  |
| `<form noValidate>` (como auth / clients sheet)                                       | Confiar en validación HTML nativa                                 |
| `SheetFooter` en **fila** (Cancelar \| Guardar)                                       | Footer en columna / botones apilados a full width                 |

- Controles: `aria-invalid` + `data-invalid` en el `Field`.
- Referencia viva: `sign-in-form.tsx`, `client-form/client-form-sheet.tsx`, wrappers en `src/shared/forms/` (`OptionSelect` / `OptionCombobox`, `CharacterCountTextarea`, `ImageFileUpload`).

4. **Validación:** mismo schema Zod isomórfico front + back (`modules/{entity}/schemas`). TanStack Form (`validators.onSubmit` = schema Standard Schema). Sin `noValidate`, el `required` HTML roba el submit y **no** se ve `FieldError`.
5. **Submit:** botón loading + toast éxito/error; no cerrar el Sheet si falla.
6. **Prohibido:** formularios multi-columna densos; placeholder como único label; duplicar shells de Field/label/error; depender de validación HTML nativa; footer de Sheet en columna; **copy técnico en UI** (API, Zod, NIT/DIAN, soft-delete). Títulos y descripciones hablan al usuario final (INC-009).

### Empty

Usar shadcn Empty ([docs](https://ui.shadcn.com/docs/components/base/empty)):

```tsx
<Empty className="border-border border">
  <EmptyHeader>
    <EmptyMedia variant="icon">{/* Lucide */}</EmptyMedia>
    <EmptyTitle>…</EmptyTitle>
    <EmptyDescription>…</EmptyDescription>
  </EmptyHeader>
  <EmptyContent>
    <Button>{/* CTA primaria */}</Button>
  </EmptyContent>
</Empty>
```

Copy útil + **una** acción clara. No pantallas en blanco.

### Item

Usar shadcn Item ([docs](https://ui.shadcn.com/docs/components/base/item)) para filas/cards de lista y para filas de asociadas en detalle. Preferir `variant="outline"` en grillas; `size="sm"` en densidades altas.

### Reglas transversales

- Soft-delete: confirmar; no `DELETE` físico desde UI.
- Status de negocio ≠ tombstone (`deletedAt`).
- Skeletons en fetch; toasts para feedback global.
- Mobile-first + tokens; sin hex.

---

## Flujo del agente al tocar UI

1. Leer `DESIGN.md` (este archivo).
2. Leer tokens actuales en `src/app/globals.css`.
3. Preferir shadcn / ReUI / shared (`src/components/ui/*`, `src/components/reui/*`, `src/shared/*`) — **no** HTML crudo estilizado (`<table>`, `<input>`, `<button>`, …). Ver AGENTS §1a. Registries: [shadcn](https://ui.shadcn.com/docs/components), [ReUI](https://reui.io/components/table), [Animate UI](https://animate-ui.com/docs/components/), [Modern UI](https://modern-ui.org/docs/components/).
4. Si falta token → extender `globals.css` → luego usar clase.
5. Verificar mobile-first + a11y + DoD (`pnpm validate` si aplica).

### Tablas y datos tabulares

- Usar `Table` + partes de `src/components/ui/table` (y patrones ReUI `c-table-*` / `Frame` + `Badge` cuando aplique).
- TanStack Table solo para estado/columnas; el DOM sigue siendo shadcn `Table`.
- **Prohibido** armar `<table>`/`<thead>`/`<tr>`/`<td>` a mano en la app. Excepción: `src/modules/pdf/**`.

---

## Extender el sistema

```css
/* 1) src/app/globals.css — colores en :root y .dark; geometría solo en :root */
:root {
  --mi-token: /* color light */;
  --radius: 0.625rem; /* geometría: una vez */
}
.dark {
  --mi-token: /* color dark — sin --radius / --spacing aquí */;
}

/* 2) @theme inline */
@theme inline {
  --color-mi-token: var(--mi-token);
}
```

```tsx
// 3) Componente
<div className="bg-mi-token text-foreground" />
```

Nunca al revés (color en componente primero).
