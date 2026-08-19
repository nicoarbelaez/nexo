'use client';

import { FieldGroup, FieldSet } from '@/components/ui/field';
import {
  SUPPLIER_KIND_OPTIONS,
  SUPPLIER_NOTES_MAX_CHARS,
  SUPPLIER_TAX_ID_TYPE_OPTIONS,
  SupplierPhoneField,
  SupplierSelectField,
  SupplierTaxIdField,
  SupplierTextareaField,
  SupplierTextField,
} from '@/modules/suppliers/components/supplier-form/supplier-form-fields';
import type { useSupplierFormSheet } from '@/modules/suppliers/components/supplier-form/use-supplier-form-sheet';

type SupplierFormBodyProps = {
  form: ReturnType<typeof useSupplierFormSheet>['form'];
  /** Shown only when 2+ issuers exist; a single-issuer install auto-defaults. */
  issuerOptions?: ReadonlyArray<{ value: string; label: string }>;
};

export function SupplierFormBody({ form, issuerOptions }: SupplierFormBodyProps) {
  return (
    <FieldSet>
      <FieldGroup className="gap-5">
        {issuerOptions ? (
          <form.Field name="issuerId">
            {(field) => (
              <SupplierSelectField
                field={field}
                label="Emisor"
                required
                options={issuerOptions}
                placeholder="Selecciona un emisor"
              />
            )}
          </form.Field>
        ) : null}

        <form.Field name="kind">
          {(field) => (
            <SupplierSelectField
              field={field}
              label="Tipo"
              required
              options={SUPPLIER_KIND_OPTIONS}
              placeholder="Tipo de proveedor"
            />
          )}
        </form.Field>

        <form.Field name="displayName">
          {(field) => (
            <SupplierTextField
              field={field}
              label="Nombre para mostrar"
              required
            />
          )}
        </form.Field>

        <form.Field name="legalName">
          {(field) => <SupplierTextField field={field} label="Razón social" />}
        </form.Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <form.Field name="taxIdType">
            {(field) => (
              <SupplierSelectField
                field={field}
                label="Tipo de identificación"
                required
                options={SUPPLIER_TAX_ID_TYPE_OPTIONS}
                placeholder="NIT, CC…"
              />
            )}
          </form.Field>
          <form.Subscribe selector={(state) => state.values.taxIdType}>
            {(taxIdType) => (
              <form.Field name="taxIdRaw">
                {(field) => (
                  <SupplierTaxIdField
                    field={field}
                    label="NIT / documento"
                    required
                    withCheckDigit={taxIdType === 'nit'}
                    placeholder="900.123.456-8"
                  />
                )}
              </form.Field>
            )}
          </form.Subscribe>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <form.Field name="email">
            {(field) => (
              <SupplierTextField field={field} label="Email" type="email" />
            )}
          </form.Field>
          <form.Field name="phone">
            {(field) => <SupplierPhoneField field={field} label="Teléfono" />}
          </form.Field>
        </div>

        <form.Field name="addressLine">
          {(field) => <SupplierTextField field={field} label="Dirección" />}
        </form.Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <form.Field name="city">
            {(field) => <SupplierTextField field={field} label="Ciudad" />}
          </form.Field>
          <form.Field name="region">
            {(field) => (
              <SupplierTextField field={field} label="Departamento" />
            )}
          </form.Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <form.Field name="bankName">
            {(field) => <SupplierTextField field={field} label="Banco" />}
          </form.Field>
          <form.Field name="bankAccountType">
            {(field) => (
              <SupplierTextField field={field} label="Tipo de cuenta" />
            )}
          </form.Field>
          <form.Field name="bankAccountNumber">
            {(field) => (
              <SupplierTextField field={field} label="Número de cuenta" />
            )}
          </form.Field>
        </div>

        <form.Field name="notes">
          {(field) => (
            <SupplierTextareaField
              field={field}
              label="Notas"
              maxChars={SUPPLIER_NOTES_MAX_CHARS}
              rows={4}
            />
          )}
        </form.Field>
      </FieldGroup>
    </FieldSet>
  );
}
