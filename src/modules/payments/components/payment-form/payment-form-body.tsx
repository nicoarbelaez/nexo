'use client';

import { FieldGroup, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  PAYMENT_DIRECTION_OPTIONS,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_NOTES_MAX_CHARS,
} from '@/modules/payments/components/payment-form/payment-form-fields';
import type { usePaymentFormSheet } from '@/modules/payments/components/payment-form/use-payment-form-sheet';
import { CharacterCountTextarea } from '@/shared/forms/character-count-textarea';
import { fieldHasError } from '@/shared/forms/field/field-errors';
import { FormField } from '@/shared/forms/field/form-field';
import { OptionCombobox } from '@/shared/forms/option/option-combobox';
import { OptionSelect } from '@/shared/forms/option/option-select';

type PaymentFormBodyProps = {
  form: ReturnType<typeof usePaymentFormSheet>['form'];
  issuerOptions?: ReadonlyArray<{ value: string; label: string }>;
  clientOptions: ReadonlyArray<{ value: string; label: string }>;
  supplierOptions: ReadonlyArray<{ value: string; label: string }>;
};

export function PaymentFormBody({
  form,
  issuerOptions,
  clientOptions,
  supplierOptions,
}: PaymentFormBodyProps) {
  return (
    <FieldSet>
      <FieldGroup className="gap-5">
        {issuerOptions && issuerOptions.length > 1 ? (
          <form.Field name="issuerId">
            {(field) => (
              <OptionSelect
                id={field.name}
                name={field.name}
                label="Emisor"
                required
                options={issuerOptions}
                value={(field.state.value as string | undefined) ?? ''}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                errors={field.state.meta.errors}
                placeholder="Selecciona un emisor"
              />
            )}
          </form.Field>
        ) : null}

        <form.Field name="direction">
          {(field) => (
            <OptionSelect
              id={field.name}
              name={field.name}
              label="Dirección"
              required
              options={PAYMENT_DIRECTION_OPTIONS}
              value={(field.state.value as string | undefined) ?? ''}
              onChange={(next) =>
                field.handleChange(next as 'inbound' | 'outbound')
              }
              onBlur={field.handleBlur}
              errors={field.state.meta.errors}
            />
          )}
        </form.Field>

        <form.Subscribe selector={(state) => state.values.direction}>
          {(direction) =>
            direction === 'outbound' ? (
              <form.Field name="supplierId">
                {(field) => (
                  <OptionCombobox
                    id={field.name}
                    name={field.name}
                    label="Proveedor"
                    required
                    includeField={false}
                    options={supplierOptions}
                    value={(field.state.value as string | undefined) ?? ''}
                    onChange={field.handleChange}
                    onBlur={field.handleBlur}
                    errors={field.state.meta.errors}
                    placeholder="Buscar proveedor…"
                    emptyText="Sin proveedores"
                  />
                )}
              </form.Field>
            ) : (
              <form.Field name="clientId">
                {(field) => (
                  <OptionCombobox
                    id={field.name}
                    name={field.name}
                    label="Cliente"
                    required
                    includeField={false}
                    options={clientOptions}
                    value={(field.state.value as string | undefined) ?? ''}
                    onChange={field.handleChange}
                    onBlur={field.handleBlur}
                    errors={field.state.meta.errors}
                    placeholder="Buscar cliente…"
                    emptyText="Sin clientes"
                  />
                )}
              </form.Field>
            )
          }
        </form.Subscribe>

        <div className="grid gap-5 sm:grid-cols-2">
          <form.Field name="paidAt">
            {(field) => {
              const isInvalid = fieldHasError(field.state.meta.errors);
              return (
                <FormField
                  htmlFor={field.name}
                  label="Fecha de pago"
                  required
                  errors={field.state.meta.errors}
                >
                  <Input
                    id={field.name}
                    name={field.name}
                    type="date"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    aria-invalid={isInvalid || undefined}
                    aria-required
                    required
                  />
                </FormField>
              );
            }}
          </form.Field>

          <form.Field name="amount">
            {(field) => {
              const isInvalid = fieldHasError(field.state.meta.errors);
              return (
                <FormField
                  htmlFor={field.name}
                  label="Monto"
                  required
                  errors={field.state.meta.errors}
                >
                  <Input
                    id={field.name}
                    name={field.name}
                    inputMode="decimal"
                    placeholder="0.00"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    aria-invalid={isInvalid || undefined}
                    aria-required
                    required
                    leadingIcon={false}
                    className="font-mono tabular-nums"
                  />
                </FormField>
              );
            }}
          </form.Field>
        </div>

        <form.Field name="method">
          {(field) => (
            <OptionSelect
              id={field.name}
              name={field.name}
              label="Método"
              required
              options={PAYMENT_METHOD_OPTIONS}
              value={(field.state.value as string | undefined) ?? ''}
              onChange={(next) =>
                field.handleChange(
                  next as
                    | 'cash'
                    | 'bank_transfer'
                    | 'card'
                    | 'check'
                    | 'other',
                )
              }
              onBlur={field.handleBlur}
              errors={field.state.meta.errors}
            />
          )}
        </form.Field>

        <form.Field name="reference">
          {(field) => {
            const isInvalid = fieldHasError(field.state.meta.errors);
            return (
              <FormField
                htmlFor={field.name}
                label="Referencia"
                errors={field.state.meta.errors}
              >
                <Input
                  id={field.name}
                  name={field.name}
                  value={(field.state.value as string | undefined) ?? ''}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={isInvalid || undefined}
                  leadingIcon={false}
                />
              </FormField>
            );
          }}
        </form.Field>

        <form.Field name="notes">
          {(field) => (
            <CharacterCountTextarea
              id={field.name}
              name={field.name}
              label="Notas"
              maxChars={PAYMENT_NOTES_MAX_CHARS}
              softLimit
              rows={4}
              value={(field.state.value as string | undefined) ?? ''}
              onChange={(next) => field.handleChange(next)}
              onBlur={field.handleBlur}
              errors={field.state.meta.errors}
            />
          )}
        </form.Field>
      </FieldGroup>
    </FieldSet>
  );
}
