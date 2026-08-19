'use client';

import { useId } from 'react';

import { FieldDescription } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { fieldHasError } from '@/shared/forms/field/field-errors';
import { FormField } from '@/shared/forms/field/form-field';
import { MarkdownHighlightTextarea } from '@/shared/forms/highlight/markdown-highlight/markdown-highlight-textarea';

export type CharacterCountTextareaProps = {
  id?: string;
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  maxChars: number;
  /** Soft limit: typing past max is allowed; counter warns when over. */
  softLimit?: boolean;
  placeholder?: string;
  rows?: number;
  name?: string;
  description?: string;
  errors?: unknown[];
  className?: string;
  disabled?: boolean;
  /**
   * When true, textarea grows with content. Default false: fixed height
   * (from `rows`) with internal scroll.
   */
  autoGrow?: boolean;
  /**
   * When false, render only the textarea + counter so a parent
   * (FormSectionRow) owns the label and FieldError.
   */
  includeField?: boolean;
  /** Opt-in: overlays live markdown syntax highlighting on top of the textarea. */
  markdownHighlight?: boolean;
  /**
   * When true, shows the native vertical resize handle so the user can drag
   * the textarea taller/shorter. Ignored when `autoGrow` is true (autoGrow
   * already recomputes height from content every render, which would fight
   * a manual resize).
   */
  resizable?: boolean;
};

/**
 * ReUI c-textarea-6 pattern: character counter + optional auto-grow.
 * Default: fixed height with overflow scroll (notes / long text).
 */
export function CharacterCountTextarea({
  id: idProp,
  label,
  required = false,
  value,
  onChange,
  onBlur,
  maxChars,
  softLimit = true,
  placeholder,
  rows = 4,
  name,
  description,
  errors,
  className,
  disabled,
  autoGrow = false,
  includeField = true,
  markdownHighlight = false,
  resizable = false,
}: CharacterCountTextareaProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const length = value.length;
  const remaining = maxChars - length;
  const isOver = remaining < 0;
  const isNearLimit = !isOver && remaining <= Math.max(20, Math.floor(maxChars * 0.05));
  const isInvalid = fieldHasError(errors);

  const counter = (
    <span
      className={cn(
        'text-xs tabular-nums',
        isOver
          ? 'text-destructive font-semibold'
          : isNearLimit
            ? 'text-foreground font-medium'
            : 'text-muted-foreground',
      )}
      aria-live="polite"
    >
      {length}/{maxChars}
    </span>
  );

  const TextareaComponent = markdownHighlight ? MarkdownHighlightTextarea : Textarea;

  const control = (
    <>
      {includeField ? null : <div className="flex justify-end">{counter}</div>}
      <TextareaComponent
        id={id}
        name={name}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        rows={rows}
        aria-invalid={isInvalid || isOver || undefined}
        aria-required={required || undefined}
        onBlur={onBlur}
        onChange={(event) => {
          const next = event.target.value;
          if (!softLimit && next.length > maxChars) return;
          onChange(next);
        }}
        className={cn(
          !autoGrow && resizable ? 'resize-y' : 'resize-none',
          autoGrow
            ? 'field-sizing-content min-h-24 overflow-hidden'
            : 'field-sizing-fixed overflow-y-auto',
        )}
      />
      {isOver ? (
        <FieldDescription className="text-destructive">
          Superaste el límite recomendado ({maxChars} caracteres). Puedes seguir editando; conviene
          acortar antes de guardar.
        </FieldDescription>
      ) : null}
    </>
  );

  if (!includeField) {
    return <div className={cn('space-y-1.5', className)}>{control}</div>;
  }

  return (
    <FormField
      htmlFor={id}
      label={label}
      required={required}
      errors={errors}
      className={className}
      labelAccessory={counter}
      description={isOver || isInvalid ? undefined : description}
    >
      {control}
    </FormField>
  );
}
