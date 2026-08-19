export type ApiIssue = { path: (string | number)[]; message: string };

export class ApiError extends Error {
  readonly status: number;
  readonly issues: ApiIssue[];

  constructor(message: string, options: { status: number; issues?: ApiIssue[] }) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status;
    this.issues = options.issues ?? [];
  }
}

function isApiIssue(value: unknown): value is ApiIssue {
  return (
    typeof value === 'object' &&
    value !== null &&
    'path' in value &&
    Array.isArray((value as { path: unknown }).path) &&
    'message' in value &&
    typeof (value as { message: unknown }).message === 'string'
  );
}

function deriveMessageFromIssues(issues: ApiIssue[]): string {
  const [first, ...rest] = issues;
  if (!first) return 'Error de red';
  return rest.length > 0 ? `${first.message} (+${rest.length} más)` : first.message;
}

export async function parseJson<T>(response: Response): Promise<T> {
  const body: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    const rawError =
      typeof body === 'object' && body && 'error' in body
        ? (body as { error: unknown }).error
        : undefined;

    if (typeof rawError === 'string') {
      throw new ApiError(rawError, { status: response.status });
    }

    if (Array.isArray(rawError) && rawError.every(isApiIssue)) {
      const issues = rawError as ApiIssue[];
      throw new ApiError(deriveMessageFromIssues(issues), {
        status: response.status,
        issues,
      });
    }

    throw new ApiError('Error de red', { status: response.status });
  }
  return body as T;
}
