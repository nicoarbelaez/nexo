import { computeDianCheckDigit } from '@/modules/clients/lib/tax-id/dian-check-digit';
import { parseTaxIdParts } from '@/modules/clients/lib/tax-id/normalize-tax-id';

export type TaxIdType = 'nit' | 'cc' | 'ce' | 'other';

export type TaxIdValidationResult =
  | {
      ok: true;
      type: TaxIdType;
      number: string;
      dv: string | null;
    }
  | {
      ok: false;
      error: string;
    };

type ValidateTaxIdInput = {
  type: TaxIdType;
  raw: string;
};

export function validateTaxId(input: ValidateTaxIdInput): TaxIdValidationResult {
  if (input.type === 'nit') {
    const parts = parseTaxIdParts(input.raw, { assumeTrailingDv: true });
    if (!parts.number || !parts.dv || !/^\d+$/.test(parts.number)) {
      return { ok: false, error: 'NIT inválido' };
    }
    if (!/^\d$/.test(parts.dv)) {
      return { ok: false, error: 'Dígito de verificación inválido' };
    }
    const expected = computeDianCheckDigit(parts.number);
    if (Number(parts.dv) !== expected) {
      return { ok: false, error: 'Dígito de verificación NIT incorrecto' };
    }
    return {
      ok: true,
      type: 'nit',
      number: parts.number,
      dv: parts.dv,
    };
  }

  const parts = parseTaxIdParts(input.raw);
  if (!parts.number || !/^\d+$/.test(parts.number)) {
    return { ok: false, error: 'Identificación inválida' };
  }

  if (input.type === 'cc' || input.type === 'ce') {
    if (parts.number.length < 5 || parts.number.length > 13) {
      return { ok: false, error: 'Longitud de documento inválida' };
    }
  }

  return {
    ok: true,
    type: input.type,
    number: parts.number,
    dv: null,
  };
}
