'use client';

import { useMemo } from 'react';
import { parseISO } from 'date-fns';
import type { Matcher } from 'react-day-picker';

import {
  formatValidityDayCount,
  maxValidUntilIso,
  MIN_ISSUE_DATE_ISO,
  minValidUntilIso,
  parseIsoDate,
  VALID_UNTIL_PRESET_DAYS,
  validityDayCount,
} from '@/modules/quotes/components/quote-form/quote-form-date-bounds';
import {
  quoteFormDatosDateFieldClassName,
  quoteFormDatosDateIssueClassName,
  quoteFormDatosDatePairClassName,
} from '@/modules/quotes/components/quote-form/quote-form-datos/dates-pair-layout';
import type { QuoteFormApi } from '@/modules/quotes/components/quote-form/use-quote-form';
import { DatePickerField } from '@/shared/forms/date-picker-field';
import { fieldHasError } from '@/shared/forms/field/field-errors';
import { FormSectionRow } from '@/shared/forms/section/form-section/form-section-row';

type QuoteFormDatosDatesProps = {
  form: QuoteFormApi;
};

function validUntilDisabled(issueDate: string): Matcher[] {
  const minUntil = minValidUntilIso(issueDate);
  const maxUntil = maxValidUntilIso(issueDate);
  const matchers: Matcher[] = [];
  if (minUntil) matchers.push({ before: parseISO(minUntil) });
  if (maxUntil) matchers.push({ after: parseISO(maxUntil) });
  return matchers;
}

// Required-error paths below are wired correctly, but `DatePickerField` has no
// clear button and `emptyDefaults()` always prefills a valid date — so these
// fields can never actually go empty through the UI, and the error never shows.
export function QuoteFormDatosDates({ form }: QuoteFormDatosDatesProps) {
  const issueDisabled = useMemo(() => {
    const min = parseISO(MIN_ISSUE_DATE_ISO);
    return [{ before: min }, { after: new Date() }];
  }, []);

  return (
    <div className={quoteFormDatosDatePairClassName}>
      <form.Field name="issueDate">
        {(field) => (
          <FormSectionRow
            htmlFor={field.name}
            label="Fecha de emisión"
            required
            errors={field.state.meta.errors}
            showSeparator={false}
            className={quoteFormDatosDateIssueClassName}
          >
            <DatePickerField
              id={field.name}
              name={field.name}
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
              required
              invalid={fieldHasError(field.state.meta.errors)}
              disabled={issueDisabled}
              enabledPresetDays={[0]}
            />
          </FormSectionRow>
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.values.issueDate}>
        {(issueDate) => (
          <form.Field name="validUntil">
            {(field) => {
              const days = validityDayCount(issueDate, field.state.value);
              return (
                <FormSectionRow
                  htmlFor={field.name}
                  label="Vigencia"
                  required
                  errors={field.state.meta.errors}
                  showSeparator={false}
                  className={quoteFormDatosDateFieldClassName}
                  labelAccessory={
                    days != null ? (
                      <span className="text-xs text-muted-foreground">
                        {formatValidityDayCount(days)}
                      </span>
                    ) : null
                  }
                >
                  <DatePickerField
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={field.handleChange}
                    onBlur={field.handleBlur}
                    required
                    invalid={fieldHasError(field.state.meta.errors)}
                    disabled={validUntilDisabled(issueDate)}
                    enabledPresetDays={VALID_UNTIL_PRESET_DAYS}
                    baseDate={parseIsoDate(issueDate)}
                  />
                </FormSectionRow>
              );
            }}
          </form.Field>
        )}
      </form.Subscribe>
    </div>
  );
}
