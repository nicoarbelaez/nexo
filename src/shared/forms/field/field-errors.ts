export type FieldErrorMessage = { message: string };

type MessageError = { message?: string };

function extractMessage(error: unknown): string | undefined {
  if (typeof error === 'string') {
    const trimmed = error.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }

  if (!error || typeof error !== 'object') {
    return undefined;
  }

  if ('message' in error && typeof (error as MessageError).message === 'string') {
    const trimmed = (error as MessageError).message!.trim();
    if (trimmed.length > 0) return trimmed;
  }

  // TanStack / nested wrappers: { message: { message: '…' } }
  if (
    'message' in error &&
    (error as { message: unknown }).message &&
    typeof (error as { message: unknown }).message === 'object'
  ) {
    return extractMessage((error as { message: unknown }).message);
  }

  // Zod-like issue bag without top-level message string
  if ('issues' in error && Array.isArray((error as { issues: unknown[] }).issues)) {
    for (const issue of (error as { issues: unknown[] }).issues) {
      const message = extractMessage(issue);
      if (message) return message;
    }
  }

  return undefined;
}

/**
 * Normalizes TanStack Form / Zod Standard Schema field errors for shadcn FieldError.
 * Never invents opaque copy like "Valor inválido" — schemas must provide Spanish messages.
 */
export function toFieldErrors(errors: unknown[] | undefined): FieldErrorMessage[] {
  if (!errors?.length) {
    return [];
  }

  const normalized: FieldErrorMessage[] = [];
  for (const error of errors) {
    const message = extractMessage(error);
    if (message) normalized.push({ message });
  }
  return normalized;
}

export function fieldHasError(errors: unknown[] | undefined): boolean {
  return toFieldErrors(errors).length > 0;
}
