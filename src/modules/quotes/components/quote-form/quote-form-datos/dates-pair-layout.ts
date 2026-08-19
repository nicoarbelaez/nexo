/** Shared desktop pair chrome for emisión + vigencia inside Datos. */
export const quoteFormDatosDatePairClassName =
  'md:grid md:grid-cols-2 md:items-start md:gap-5 md:px-4 md:py-3';

/**
 * Below md: Form 6 label|control row. From md: label stacked above the picker
 * so two columns stay readable.
 */
export const quoteFormDatosDateFieldClassName =
  'md:grid-cols-1 md:gap-1.5 md:px-0 md:py-0 md:[&>div:first-child]:pt-0';

/** Hairline between the stacked date rows on mobile only (no Separator in the pair). */
export const quoteFormDatosDateIssueClassName = `${quoteFormDatosDateFieldClassName} max-md:border-b`;
