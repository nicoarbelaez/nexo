'use client';

import type { AnyFormApi } from '@tanstack/react-form';
import { useForm } from '@tanstack/react-form';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { toast } from '@/components/ui/toast';
import type { DocumentDto } from '@/modules/documents/mappers/document-mapper';
import {
  defaultsFromQuote,
  emptyDefaults,
} from '@/modules/quotes/components/quote-form/quote-form-defaults';
import { toSubmitPayload } from '@/modules/quotes/lib/quote/quote-form-payload';
import { createQuoteApi, quotesQueryKeys, updateQuoteApi } from '@/modules/quotes/lib/quotes-api';
import {
  zodIssuesToFormFields,
  zodPathToFormField,
} from '@/modules/quotes/lib/zod-issues-to-form-fields';
import { CreateQuoteSchema } from '@/modules/quotes/schemas/quote';
import { ApiError, type ApiIssue } from '@/shared/api/parse-json';
import { focusFirstInvalidControl } from '@/shared/forms/focus-first-invalid';

const SECTION_ITEMS_AGGREGATE = /^(sections\[\d+\]\.items)\[\d+\]/;

function isIssueUnmapped(issue: ApiIssue, registeredFields: ReadonlySet<string>): boolean {
  const path = zodPathToFormField(issue.path);
  if (!path) return true;
  if (registeredFields.has(path)) return false;
  const aggregate = SECTION_ITEMS_AGGREGATE.exec(path)?.[1];
  return !(aggregate && registeredFields.has(aggregate));
}

/**
 * `@tanstack/form-core`'s `_handleSubmit` only calls `this.validate("submit")`
 * — the thing that actually re-runs `validators.onSubmit` — while
 * `state.isFieldsValid` is true (see `FormApi.js`). None of this form's
 * fields (`clientId`/`title`, or the synthesized array paths like
 * `items[…]`/`sections`/`paymentPlan.rows[…]`) have field-level validators
 * of their own, so `validateAllFields` — which DOES run unconditionally on
 * every submit, but only re-checks each field's OWN validators — can never
 * clear a stale `errorMap.onSubmit` entry. Once any field fails once,
 * `isFieldsValid` is permanently false and `_handleSubmit` returns before
 * ever reaching `this.validate("submit")` again: every inline error freezes
 * at whatever it was on the first failed submit — fixed fields keep
 * showing their old message, and a row added afterwards never gets
 * validated at all, because the schema simply stops running.
 *
 * Clearing every stale `onSubmit` entry right before each submit attempt
 * unblocks that gate so `CreateQuoteSchema` gets to run fresh every time.
 */
function clearStaleSubmitFieldErrors(form: AnyFormApi) {
  for (const path of Object.keys(form.state.fieldMeta)) {
    const meta = form.getFieldMeta(path);
    if (!meta?.errorMap?.onSubmit) continue;
    form.setFieldMeta(path, (prev) =>
      prev
        ? {
            ...prev,
            errorMap: { ...prev.errorMap, onSubmit: undefined },
            errorSourceMap: { ...prev.errorSourceMap, onSubmit: undefined },
          }
        : prev,
    );
  }
}

const patchedForms = new WeakSet<object>();

export function useQuoteForm(input: {
  mode: 'create' | 'edit';
  quote?: DocumentDto | null;
  clientId?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues:
      input.mode === 'edit' && input.quote
        ? defaultsFromQuote(input.quote)
        : emptyDefaults(input.clientId),
    validators: {
      onSubmit: ({ value }) => {
        const result = CreateQuoteSchema.safeParse(toSubmitPayload(value));
        if (result.success) return undefined;
        return { fields: zodIssuesToFormFields(result.error.issues) };
      },
    },
    onSubmit: async ({ value }) => {
      try {
        const parsed = CreateQuoteSchema.parse(toSubmitPayload(value));
        if (input.mode === 'create') {
          const created = await createQuoteApi(parsed);
          toast.add({
            title: 'Cotización creada',
            description: created.title,
            type: 'success',
          });
          await queryClient.invalidateQueries({
            queryKey: quotesQueryKeys.all,
          });
          router.push(`/quotes/${created.id}`);
          return;
        }

        if (!input.quote) return;
        const updated = await updateQuoteApi(input.quote.id, parsed);
        toast.add({
          title: 'Cotización actualizada',
          description: updated.title,
          type: 'success',
        });
        await queryClient.invalidateQueries({
          queryKey: quotesQueryKeys.all,
        });
        await queryClient.invalidateQueries({
          queryKey: quotesQueryKeys.detail(input.quote.id),
        });
        router.push(`/quotes/${input.quote.id}`);
      } catch (error) {
        if (error instanceof ApiError && error.issues.length > 0) {
          const fields = zodIssuesToFormFields(error.issues);
          form.setErrorMap({
            onSubmit: { form: error.message, fields },
          });

          const registeredFields = new Set(Object.keys(form.fieldInfo));
          const unmapped = error.issues.filter((issue) => isIssueUnmapped(issue, registeredFields));

          if (unmapped.length === 0) return;
        }

        toast.add({
          title: input.mode === 'create' ? 'No se pudo crear' : 'No se pudo guardar',
          description: error instanceof Error ? error.message : 'Error desconocido',
          type: 'error',
        });
      }
    },
  });

  if (!patchedForms.has(form)) {
    patchedForms.add(form);
    const originalHandleSubmit = form.handleSubmit.bind(form) as (
      ...args: unknown[]
    ) => Promise<void>;
    form.handleSubmit = ((...args: unknown[]) => {
      clearStaleSubmitFieldErrors(form);
      return originalHandleSubmit(...args).then(() => {
        focusFirstInvalidControl();
      });
    }) as typeof form.handleSubmit;
  }

  return { form };
}

export type QuoteFormApi = ReturnType<typeof useQuoteForm>['form'];
