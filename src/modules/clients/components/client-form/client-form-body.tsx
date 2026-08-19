'use client';

import { FieldGroup, FieldSet } from '@/components/ui/field';
import {
  CLIENT_NOTES_MAX_CHARS,
  ClientPhoneField,
  ClientSelectField,
  ClientTaxIdField,
  ClientTextareaField,
  ClientTextField,
  KIND_OPTIONS,
  STATUS_OPTIONS,
  TAX_ID_TYPE_OPTIONS,
} from '@/modules/clients/components/client-form/client-form-fields';
import type { useClientFormSheet } from '@/modules/clients/components/client-form/use-client-form-sheet';
import { ImageFileUpload } from '@/shared/forms/image-file-upload';

type ClientFormBodyProps = {
  form: ReturnType<typeof useClientFormSheet>['form'];
  onLogoChange: (file: File | null) => void;
  defaultLogoUrl?: string | null;
  /** Shown only when 2+ issuers exist; a single-issuer install auto-defaults. */
  issuerOptions?: ReadonlyArray<{ value: string; label: string }>;
};

export function ClientFormBody({
  form,
  onLogoChange,
  defaultLogoUrl,
  issuerOptions,
}: ClientFormBodyProps) {
  return (
    <FieldSet>
      <FieldGroup className="gap-5">
        {issuerOptions ? (
          <form.Field name="issuerId">
            {(field) => (
              <ClientSelectField
                field={field}
                label="Emisor"
                required
                options={issuerOptions}
                placeholder="Selecciona un emisor"
              />
            )}
          </form.Field>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <form.Field name="kind">
            {(field) => (
              <ClientSelectField
                field={field}
                label="Tipo"
                required
                options={KIND_OPTIONS}
                placeholder="Tipo de cliente"
              />
            )}
          </form.Field>
          <form.Field name="status">
            {(field) => (
              <ClientSelectField
                field={field}
                label="Estado"
                required
                options={STATUS_OPTIONS}
                placeholder="Estado"
              />
            )}
          </form.Field>
        </div>

        <form.Field name="displayName">
          {(field) => (
            <ClientTextField
              field={field}
              label="Nombre para mostrar"
              required
            />
          )}
        </form.Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <form.Field name="taxIdType">
            {(field) => (
              <ClientSelectField
                field={field}
                label="Tipo de identificación"
                required
                options={TAX_ID_TYPE_OPTIONS}
                placeholder="NIT, CC…"
              />
            )}
          </form.Field>
          <form.Subscribe selector={(state) => state.values.taxIdType}>
            {(taxIdType) => (
              <form.Field name="taxIdRaw">
                {(field) => (
                  <ClientTaxIdField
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
              <ClientTextField field={field} label="Email" type="email" />
            )}
          </form.Field>
          <form.Field name="phone">
            {(field) => <ClientPhoneField field={field} label="Teléfono" />}
          </form.Field>
        </div>

        <form.Field name="addressLine">
          {(field) => <ClientTextField field={field} label="Dirección" />}
        </form.Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <form.Field name="city">
            {(field) => <ClientTextField field={field} label="Ciudad" />}
          </form.Field>
          <form.Field name="region">
            {(field) => (
              <ClientTextField field={field} label="Departamento" />
            )}
          </form.Field>
        </div>

        <form.Field name="notes">
          {(field) => (
            <ClientTextareaField
              field={field}
              label="Notas"
              maxChars={CLIENT_NOTES_MAX_CHARS}
              rows={4}
            />
          )}
        </form.Field>

        <ImageFileUpload
          id="client-logo"
          label="Logo"
          defaultPreviewUrl={defaultLogoUrl}
          onFileChange={onLogoChange}
        />
      </FieldGroup>
    </FieldSet>
  );
}
