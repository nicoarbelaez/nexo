'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import {
  clientsQueryKeys,
  fetchClient,
  fetchClients,
} from '@/modules/clients/lib/clients-api';
import { fetchIssuers, issuersQueryKeys } from '@/modules/issuers/lib/issuers-api';
import { QuoteFormDatosDates } from '@/modules/quotes/components/quote-form/quote-form-datos/quote-form-datos-dates';
import { mergeClientOptions } from '@/modules/quotes/components/quote-form/quote-form-datos/merge-client-options';
import type { QuoteFormApi } from '@/modules/quotes/components/quote-form/use-quote-form';
import { CharacterCountTextarea } from '@/shared/forms/character-count-textarea';
import { fieldHasError } from '@/shared/forms/field/field-errors';
import { MarkdownHighlightInput } from '@/shared/forms/highlight/markdown-highlight/markdown-highlight-input';
import { OptionCombobox } from '@/shared/forms/option/option-combobox';
import { OptionSelect } from '@/shared/forms/option/option-select';
import { FormSection } from '@/shared/forms/section/form-section/form-section';
import { FormSectionRow } from '@/shared/forms/section/form-section/form-section-row';

type QuoteFormDatosSectionProps = {
  form: QuoteFormApi;
  lockedClientId?: string;
  /** Only meaningful in create mode — a single-issuer install auto-defaults server-side. */
  mode?: 'create' | 'edit';
};

const ACTIVE_CLIENTS_QUERY = { status: 'active' as const, perPage: 100 };

export function QuoteFormDatosSection({
  form,
  lockedClientId,
  mode = 'create',
}: QuoteFormDatosSectionProps) {
  const clientsQuery = useQuery({
    queryKey: clientsQueryKeys.list(ACTIVE_CLIENTS_QUERY),
    queryFn: () => fetchClients(ACTIVE_CLIENTS_QUERY),
  });
  // Only relevant for `mode === 'create'` — the selector renders solely when
  // 2+ issuers exist (single-issuer installs auto-default server-side, same
  // rule as `resolveClientIssuerId`/`resolveQuoteIssuerId`).
  const issuersQuery = useQuery({
    queryKey: issuersQueryKeys.list(),
    queryFn: fetchIssuers,
    enabled: mode === 'create',
  });
  const issuerOptions = (issuersQuery.data ?? []).map((issuer) => ({
    value: issuer.id,
    label: issuer.legalName,
  }));
  const lockedClientQuery = useQuery({
    queryKey: clientsQueryKeys.detail(lockedClientId ?? ''),
    queryFn: () => fetchClient(lockedClientId!),
    enabled: Boolean(lockedClientId),
  });

  const clientOptions = useMemo(
    () =>
      mergeClientOptions(
        (clientsQuery.data?.data ?? []).map((client) => ({
          value: client.id,
          label: client.displayName,
        })),
        lockedClientQuery.data
          ? {
              value: lockedClientQuery.data.id,
              label: lockedClientQuery.data.displayName,
            }
          : undefined,
      ),
    [clientsQuery.data, lockedClientQuery.data],
  );

  const clientLocked = Boolean(lockedClientId);

  return (
    <FormSection
      title="Datos"
      description="Cliente, título, emisión y vigencia de la cotización."
    >
      {mode === 'create' && issuerOptions.length > 1 ? (
        <form.Field name="issuerId">
          {(field) => (
            <FormSectionRow
              htmlFor={field.name}
              label="Emisor"
              required
              errors={field.state.meta.errors}
            >
              <OptionSelect
                id={field.name}
                name={field.name}
                label="Emisor"
                required
                options={issuerOptions}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                errors={field.state.meta.errors}
                placeholder="Selecciona un emisor"
              />
            </FormSectionRow>
          )}
        </form.Field>
      ) : null}

      <form.Field name="clientId">
        {(field) => (
          <FormSectionRow
            htmlFor={field.name}
            label="Cliente"
            required
            errors={field.state.meta.errors}
          >
            <OptionCombobox
              id={field.name}
              name={field.name}
              label="Cliente"
              required
              includeField={false}
              options={clientOptions}
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
              errors={field.state.meta.errors}
              placeholder="Buscar cliente…"
              emptyText="Sin clientes"
              disabled={clientLocked}
            />
          </FormSectionRow>
        )}
      </form.Field>

      <form.Field name="title">
        {(field) => {
          const invalid = fieldHasError(field.state.meta.errors);
          return (
            <FormSectionRow
              htmlFor={field.name}
              label="Título"
              required
              errors={field.state.meta.errors}
            >
              <MarkdownHighlightInput
                id={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                aria-invalid={invalid || undefined}
                aria-required
                required
              />
            </FormSectionRow>
          );
        }}
      </form.Field>

      <form.Field name="concept">
        {(field) => (
          <FormSectionRow
            htmlFor={field.name}
            label="Concepto"
            errors={field.state.meta.errors}
          >
            <CharacterCountTextarea
              id={field.name}
              name={field.name}
              label="Concepto"
              includeField={false}
              maxChars={2000}
              softLimit
              rows={8}
              markdownHighlight
              resizable
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
              errors={field.state.meta.errors}
            />
          </FormSectionRow>
        )}
      </form.Field>

      <QuoteFormDatosDates form={form} />
    </FormSection>
  );
}
