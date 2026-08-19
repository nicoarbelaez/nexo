'use client';

import { IssuerTextField } from '@/modules/issuers/components/issuer-form/issuer-form-fields';
import type { useIssuerFormSheet } from '@/modules/issuers/components/issuer-form/use-issuer-form-sheet';
import { OptionSelect } from '@/shared/forms/option/option-select';

const TAX_ID_TYPE_OPTIONS = [
  { value: 'nit', label: 'NIT' },
  { value: 'cc', label: 'Cédula de ciudadanía' },
  { value: 'ce', label: 'Cédula de extranjería' },
  { value: 'other', label: 'Otro' },
];

type IssuerFormBodyProps = {
  form: ReturnType<typeof useIssuerFormSheet>['form'];
};

export function IssuerFormBody({ form }: IssuerFormBodyProps) {
  return (
    <div className="flex flex-col gap-4">
      <form.Field name="legalName">
        {(field) => (
          <IssuerTextField field={field} label="Razón social" required />
        )}
      </form.Field>

      <form.Field name="tradeName">
        {(field) => <IssuerTextField field={field} label="Nombre comercial" />}
      </form.Field>

      <div className="grid grid-cols-2 gap-4">
        <form.Field name="taxIdType">
          {(field) => (
            <OptionSelect
              id={field.name}
              name={field.name}
              label="Tipo de identificación"
              required
              options={TAX_ID_TYPE_OPTIONS}
              value={(field.state.value as string) ?? 'nit'}
              onChange={(value) => field.handleChange(value as never)}
              onBlur={field.handleBlur}
              errors={field.state.meta.errors}
            />
          )}
        </form.Field>

        <form.Field name="taxIdNumber">
          {(field) => (
            <IssuerTextField field={field} label="Número de identificación" required />
          )}
        </form.Field>
      </div>

      <form.Field name="email">
        {(field) => <IssuerTextField field={field} label="Email" type="email" />}
      </form.Field>

      <form.Field name="phone">
        {(field) => <IssuerTextField field={field} label="Teléfono" />}
      </form.Field>

      <form.Field name="addressLine">
        {(field) => <IssuerTextField field={field} label="Dirección" />}
      </form.Field>

      <div className="grid grid-cols-2 gap-4">
        <form.Field name="city">
          {(field) => <IssuerTextField field={field} label="Ciudad" />}
        </form.Field>

        <form.Field name="defaultCurrencyCode">
          {(field) => (
            <IssuerTextField
              field={field}
              label="Moneda por defecto (ISO 4217)"
              required
              placeholder="COP"
            />
          )}
        </form.Field>
      </div>
    </div>
  );
}
