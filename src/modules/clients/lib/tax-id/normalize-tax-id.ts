export function normalizeTaxIdInput(raw: string): string {
  return raw.replace(/[\s.\-]/g, '');
}

export type TaxIdParts = {
  number: string;
  dv: string | null;
};

export function parseTaxIdParts(
  raw: string,
  options?: { assumeTrailingDv?: boolean },
): TaxIdParts {
  const trimmed = raw.trim();
  const hyphenIndex = trimmed.lastIndexOf('-');

  if (hyphenIndex >= 0) {
    const left = normalizeTaxIdInput(trimmed.slice(0, hyphenIndex));
    const right = normalizeTaxIdInput(trimmed.slice(hyphenIndex + 1));
    return { number: left, dv: right || null };
  }

  const digits = normalizeTaxIdInput(trimmed);
  if (options?.assumeTrailingDv && digits.length >= 2) {
    return {
      number: digits.slice(0, -1),
      dv: digits.slice(-1),
    };
  }

  return { number: digits, dv: null };
}

export function formatTaxIdDisplay(
  number: string,
  dv?: string | null,
): string {
  const grouped = number.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  if (dv == null || dv === '') {
    return grouped;
  }
  return `${grouped}-${dv}`;
}
